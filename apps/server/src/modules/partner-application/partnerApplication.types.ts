// partnerApplication.types.ts

export type PartnerApplicationStatus =
  | "pending"
  | "approved"
  | "modification"
  | "denied";

export interface CreatePartnerApplicationDTO {
  company: {
    name: string;
    email: string;
    phone: string;
    ein?: string;
    address: string;
    country: string;
    website: string;
    description: string;
    logoUrl: string;
  };
  owner: {
    fullName: string;
    email: string;
    phone: string;
  };
  service: {
    serviceType: string;
    areasCovered: string;
    fleetDescription: string;
    numberOfDrivers: number;
  };
  additional: {
    preferredCommunication: string;
    yearsInOperation: number;
    notes?: string;
  };
}

export interface ModificationRequestDTO {
  message: string;
}

export interface ResubmitApplicationDTO
  extends Omit<CreatePartnerApplicationDTO, "company"> {
  company: Omit<CreatePartnerApplicationDTO["company"], "logoUrl">;
}
