import { catchAsync, sendResponse } from "../../response/index.js";
import { toDotNotation, unflattenBody } from "../../utils/helpers.js";
import { PartnerApplicationService } from "./partnerApplication.service.js";
import { createPartnerApplicationSchema, modificationRequestSchema, resubmitApplicationSchema } from "./partnerApplication.validation.js";

export class PartnerApplicationController {
  static create = catchAsync(async (req, res) => {
    const data = unflattenBody(req.body);
    delete data?.logo;

    if (req.files?.logo?.[0]) data.company.logoUrl = `/partner-logos/${req.files.logo[0].filename}`;

    const { error } = createPartnerApplicationSchema.validate(data);
    if (error) return res.status(400).json({ message: error.message });

    const app = await PartnerApplicationService.create(data);
    sendResponse(res, 201, "Application submitted successfully", app);
  });

  static listApproved = catchAsync(async (req, res) => {
    const apps = await PartnerApplicationService.listApproved();
    res.json({ data: apps });
  });

  static list = catchAsync(async (req, res) => {
    const apps = await PartnerApplicationService.list({
      status: req.query.status,
      search: req.query.search,
    });

    res.json({ data: apps });
  });

  static get = catchAsync(async (req, res) => {
    const app = await PartnerApplicationService.getById(req.params.id);
    if (!app) return res.status(404).json({ message: "Not found" });
    res.json({ data: app });
  });

  static approve = catchAsync(async (req, res) => {
    const app = await PartnerApplicationService.approve(req.params.id, req.user._id);
    res.json({ data: app });
  });

  static deny = catchAsync(async (req, res) => {
    const app = await PartnerApplicationService.deny(req.params.id, req.user._id, req.body?.reason);
    res.json({ data: app });
  });

  static requestModification = catchAsync(async (req, res) => {
    const { error } = modificationRequestSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const result = await PartnerApplicationService.requestModification(req.params.id, req.user._id, req.body.message);

    res.json({ data: result.app });
  });

  static delete = catchAsync(async (req, res) => {
    const result = await PartnerApplicationService.delete(req.params.id, req.user._id);
    res.json({ data: result });
  });

  static getByEditToken = catchAsync(async (req, res) => {
    const app = await PartnerApplicationService.getByEditToken(req.query.token);
    res.json({ data: app });
  });

  static resubmit = catchAsync(async (req, res) => {
    const data = unflattenBody(req.body);
    delete data?.logo;
    if (req.files?.logo?.[0]) data.company.logoUrl = `/partner-logos/${req.files.logo[0].filename}`;

    const { error } = resubmitApplicationSchema.validate(data);
    if (error) return res.status(400).json({ message: error.message });

    const updateData = toDotNotation(data);
    const app = await PartnerApplicationService.resubmit(req.params.id, req.body.token, updateData);

    res.json({ data: app });
  });

  static kpis = catchAsync(async (req, res) => {
    const data = await PartnerApplicationService.getKpis();
    res.json({ data });
  });
}
