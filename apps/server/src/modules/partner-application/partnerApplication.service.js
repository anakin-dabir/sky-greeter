import crypto from "crypto";
import { PartnerApplication } from "./partnerApplication.model.js";
import { generateNanoId } from "../../utils/nanoid.js";
import { PARTNER_APPLICATION_STATUS, assertValidTransition } from "./partnerApplication.lifecycle.js";
import { PartnerApplicationAudit } from "./partnerApplication.audit.model.js";
import { sendTemplateEmail } from "../../mailer/index.js";
import { getAppBaseUrl } from "../../config/url.config.js";
import { AppError } from "../../response/index.js";

function generateApplicationNumber() {
  return generateNanoId("WG");
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export class PartnerApplicationService {
  static async create(payload) {
    return PartnerApplication.create({
      applicationNumber: generateApplicationNumber(),
      status: PARTNER_APPLICATION_STATUS.PENDING,
      ...payload,
    });
  }

  static async list(filter = {}) {
    const query = {};

    if (filter.status && filter.status !== "all") {
      query.status = filter.status;
    }

    if (filter.search) {
      query.$or = [{ "company.name": new RegExp(filter.search, "i") }, { "owner.fullName": new RegExp(filter.search, "i") }];
    }

    return PartnerApplication.find(query).sort({ createdAt: -1 }).lean();
  }

  static async getById(id) {
    return PartnerApplication.findById(id).lean();
  }

  /* =========================
     APPROVE
     ========================= */
  static async approve(id, adminId) {
    const app = await PartnerApplication.findById(id);
    if (!app) throw new AppError("Application not found", 404);

    // Make repeated clicks safe and idempotent.
    if (app.status === PARTNER_APPLICATION_STATUS.APPROVED) {
      return app;
    }

    assertValidTransition(app.status, PARTNER_APPLICATION_STATUS.APPROVED);

    const fromStatus = app.status;
    app.status = PARTNER_APPLICATION_STATUS.APPROVED;

    app.decision = {
      decidedBy: adminId,
      decidedAt: new Date(),
    };

    if (app.editToken) {
      app.editToken.used = true;
    }

    await PartnerApplicationAudit.create({
      applicationId: app._id,
      actorId: adminId,
      actorRole: "SUPER_ADMIN",
      action: "APPROVED",
      fromStatus,
      toStatus: PARTNER_APPLICATION_STATUS.APPROVED,
    });

    await app.save();

    /* =========================
      APPROVAL EMAIL
      ========================= */
    await sendTemplateEmail({
      to: app.company.email,
      subject: "Your Worldwide Greeter Partner Application Has Been Approved",
      templateName: "partner-application-approved",
      templateData: {
        companyName: app.company.name,
        applicationNumber: app.applicationNumber,
      },
    });

    return app;
  }

  /* =========================
     DENY
     ========================= */
  static async deny(id, adminId, reason) {
    const app = await PartnerApplication.findById(id);
    if (!app) throw new AppError("Application not found", 404);

    // Make repeated clicks safe and idempotent.
    if (app.status === PARTNER_APPLICATION_STATUS.DENIED) {
      return app;
    }

    assertValidTransition(app.status, PARTNER_APPLICATION_STATUS.DENIED);

    const fromStatus = app.status;
    app.status = PARTNER_APPLICATION_STATUS.DENIED;

    app.decision = {
      decidedBy: adminId,
      decidedAt: new Date(),
      denialReason: reason,
    };

    if (app.editToken) {
      app.editToken.used = true;
    }

    await PartnerApplicationAudit.create({
      applicationId: app._id,
      actorId: adminId,
      actorRole: "SUPER_ADMIN",
      action: "DENIED",
      fromStatus,
      toStatus: PARTNER_APPLICATION_STATUS.DENIED,
      message: reason,
    });

    await app.save();

    /* =========================
      DENIAL EMAIL
      ========================= */
    await sendTemplateEmail({
      to: app.company.email,
      subject: "Update on Your Worldwide Greeter Partner Application",
      templateName: "partner-application-denied",
      templateData: {
        companyName: app.company.name,
        applicationNumber: app.applicationNumber,
      },
    });

    return app;
  }

  /* =========================
     REQUEST MODIFICATION
     ========================= */
  static async requestModification(id, adminId, message) {
    const app = await PartnerApplication.findById(id);
    if (!app) throw new AppError("Application not found", 404);

    assertValidTransition(app.status, PARTNER_APPLICATION_STATUS.MODIFICATION);

    if (!message || !message.trim()) {
      throw new AppError("Modification message is required", 400);
    }

    console.log("MODIFICATION MESSAGE:", message);

    const fromStatus = app.status;
    app.status = PARTNER_APPLICATION_STATUS.MODIFICATION;

    app.modification = {
      active: true,
      lastMessage: message,
      requestedBy: adminId,
      requestedAt: new Date(),
    };

    if (app.editToken) {
      app.editToken.used = true;
    }

    const token = crypto.randomBytes(32).toString("hex");

    app.editToken = {
      hash: hashToken(token),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      used: false,
    };

    await PartnerApplicationAudit.create({
      applicationId: app._id,
      actorId: adminId,
      actorRole: "SUPER_ADMIN",
      action: "REQUESTED_MODIFICATION",
      fromStatus,
      toStatus: PARTNER_APPLICATION_STATUS.MODIFICATION,
      message,
    });

    await app.save();

    await sendTemplateEmail({
      to: app.company.email,
      subject: "Action Required: Update Your Worldwide Greeter Partner Application",
      templateName: "partner-application-modification",
      templateData: {
        companyName: app.company.name,
        applicationNumber: app.applicationNumber,
        message,
        editLink: `${getAppBaseUrl("CUSTOMER")}/CarServicePartner?token=${token}`,
      },
    });

    return { app, token };
  }

  /* =========================
     DELETE
     ========================= */
  static async delete(id, adminId) {
    const app = await PartnerApplication.findById(id);
    if (!app) throw new AppError("Application not found", 404);

    await PartnerApplicationAudit.create({
      applicationId: app._id,
      actorId: adminId,
      actorRole: "SUPER_ADMIN",
      action: "DELETED",
      fromStatus: app.status,
      toStatus: "deleted",
    });

    await app.deleteOne();

    return { _id: id };
  }

  /* =========================
     EDIT TOKEN ACCESS
     ========================= */
  static async getByEditToken(token) {
    const hashed = hashToken(token);

    const app = await PartnerApplication.findOne({
      "editToken.hash": hashed,
      "editToken.used": false,
      "editToken.expiresAt": { $gt: new Date() },
      status: PARTNER_APPLICATION_STATUS.MODIFICATION,
    });

    if (!app) throw new AppError("Invalid or expired edit link", 400);
    return app;
  }

  /* =========================
    RESUBMIT (NEW DOCUMENT)
    ========================= */
  static async resubmit(id, token, payload) {
    // 1. Validate token and fetch original application
    const originalApp = await this.getByEditToken(token);

    if (originalApp._id.toString() !== id) {
      throw new AppError("Token does not match application", 400);
    }

    if (originalApp.status !== PARTNER_APPLICATION_STATUS.MODIFICATION) {
      throw new AppError("Application is not in modification state", 409);
    }

    // 2. Create NEW application (do NOT mutate original)
    const newApplication = await PartnerApplication.create({
      ...originalApp,
      applicationNumber: generateApplicationNumber(),
      // lineage
      parentApplicationId: originalApp._id,
      revision: (originalApp.revision || 1) + 1,
      // status
      status: PARTNER_APPLICATION_STATUS.PENDING,
      ...payload,
    });

    // 3. Invalidate edit token on original application
    originalApp.editToken.used = true;
    await originalApp.save();

    // 4. Audit trail
    await PartnerApplicationAudit.create({
      applicationId: newApplication._id,
      actorId: originalApp._id,
      actorRole: "SYSTEM",
      action: "RESUBMITTED",
      fromStatus: PARTNER_APPLICATION_STATUS.MODIFICATION,
      toStatus: PARTNER_APPLICATION_STATUS.PENDING,
    });

    return newApplication;
  }

  /* =========================
     PUBLIC: APPROVED PARTNERS
     ========================= */
  static async listApproved() {
    return PartnerApplication.find(
      { status: PARTNER_APPLICATION_STATUS.APPROVED },
      {
        "company.name": 1,
        "company.logoUrl": 1,
        "company.website": 1,
        "company.description": 1,
        "decision.decidedAt": 1,
      }
    )
      .sort({ "decision.decidedAt": -1 })
      .lean();
  }

  /* =========================
     KPIs
     ========================= */
  static async getKpis() {
    const rows = await PartnerApplication.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);

    const base = {
      approvedCount: 0,
      pendingCount: 0,
      modificationCount: 0,
      deniedCount: 0,
    };

    for (const r of rows) {
      base[`${r._id}Count`] = r.count;
    }

    return base;
  }
}
