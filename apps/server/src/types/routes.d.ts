import { Router } from "express";
import { Model } from "mongoose";
import { NOTIFICATION_EVENTS, ROLE_GROUPS, USER_ROLES } from "@worldwidegreeter/config";

export interface PaginationOptions {
  page?: number;
  limit?: number;
  defaultLimit?: number;
  Model: Model<any>;
  countFilter?: any;
}

export interface PaginationMetadata {
  currentPage: number;
  totalPages: number;
  totalDocuments: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  nextPage: number | null;
  prevPage: number | null;
  skip: number;
  results: number;
}

export interface PaginatedResponse<T = any> {
  results: number;
  pagination: PaginationMetadata;
  data: T[];
}

type Select = string[] | string | Record<string, 1 | 0>;

export type Populate = {
  from: string; // target collection
  path: string; // field on current document
  select?: Select;
  isArray?: boolean;
  foreignField?: string; // field in foreign collection
  as?: string;
};

type Pagination = "cursor" | "numeric";

export type FactoryOptions = {
  create?: {
    selectFields?: string;
    populateOptions?: any;
    response?: boolean;
  };
  getOne?: {
    selectFields?: string;
    populateOptions?: any;
  };
  getAll?: {
    select?: Select;
    populate?: Populate[] | Populate;
    sort?: Record<string, 1 | -1>;
    pagination?: Pagination;
    limit?: number;
    filter?: Record<string, any>;
    $customPipeline?: any[];
  };
  update?: {
    selectFields?: string;
    populateOptions?: any;
    returnNew?: boolean;
    runValidators?: boolean;
    response?: boolean;
  };
  updateMany?: {
    runValidators?: boolean;
  };
  softDelete?: {
    deleteField?: string;
    deleteValue?: any;
    selectFields?: string;
    populateOptions?: any;
    response?: boolean;
  };
  restore?: {
    deleteField?: string;
    restoreValue?: any;
    selectFields?: string;
    populateOptions?: any;
    response?: boolean;
  };
  count?: {};
  aggregate?: {
    pipeline?: any[];
  };
};

export type Roles = keyof typeof USER_ROLES;

export type ControllerMethod =
  | "create"
  | "getOne"
  | "getAll"
  | "update"
  | "updateMany"
  | "delete"
  | "deleteMany"
  | "softDelete"
  | "restore"
  | "count"
  | "aggregate";

export type FactoryOptionsFor<M extends ControllerMethod> = Partial<NonNullable<FactoryOptions[M]>>;

export type RoleGroupKey = keyof typeof ROLE_GROUPS;
export type RoleConfigKey = "default" | RoleGroupKey;

export type RoleConfigMap<M extends ControllerMethod> = {
  [K in RoleConfigKey]?: FactoryOptionsFor<M>;
};

export interface Controller<M extends ControllerMethod> {
  enabled: boolean;
  factoryOptions?: NonNullable<FactoryOptions[M]> | ((user: { role: Roles }, sessionId: string, querParams: any) => FactoryOptionsFor<M>);
  accessRoles?: Roles[];
  customMiddlewares?: any[];
  verifyToken?: boolean;
}

export type Controllers = {
  [M in ControllerMethod]?: Controller<M>;
};

export type CustomRouteFunction = (router: Router, Model: Model<any>) => Router;

export interface RouteConfig {
  model?: Model<any>;
  path: string;
  customRouter?: CustomRouteFunction;
  mixWithFactory?: boolean;
  controllers?: Controllers;
  version: string;
}

export function defineFactoryOptions<M extends ControllerMethod>(method: M, configs: RoleConfigMap<M>): (user: { role: Roles }) => FactoryOptionsFor<M>;

export type NotificationEventKeys = keyof typeof NOTIFICATION_EVENTS;
