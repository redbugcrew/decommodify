/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export enum CreateProjectError {
  SlugAlreadyTaken = "SlugAlreadyTaken",
  RecordAlreadyExists = "RecordAlreadyExists",
  DatabaseError = "DatabaseError",
}

export type AppEvent =
  | {
      MeEvent: MeEvent
    }
  | {
      ProjectEvent: ProjectEvent
    }
  | {
      PeopleEvent: PeopleEvent
    }

export interface Credentials {
  email: string
  password: string
}

export interface ForgotPasswordRequest {
  email: string
}

export interface InitialData {
  people: Person[]
  project: Project
}

export interface InvitePersonRequest {
  email: string
  message?: string | null
  name: string
}

export interface InvitePersonResponse {
  invitation: ProjectInvitation
}

export interface Link {
  label?: string | null
  link_type: string
  url: string
}

export interface LoginResponse {
  /** @format int64 */
  user_id: number
}

export type MeEvent = {
  PersonLoaded: MyInitialData
}

export interface MyInitialData {
  /** @format int64 */
  person_id: number
}

export interface NewProjectData {
  name: string
  person_name: string
  slug: string
}

export type PeopleEvent = {
  PersonUpdated: Person
}

export interface Person {
  about?: string | null
  /** @format int64 */
  avatar_id?: number | null
  display_name: string
  /** @format int64 */
  id: number
  /** @format int64 */
  project_id: number
}

export interface Project {
  description?: string | null
  /** @format int64 */
  id: number
  links: Link[]
  name: string
  slug: string
}

export type ProjectEvent = {
  ProjectUpdated: Project
}

export interface ProjectInvitation {
  created_at: string
  expires_at: string
  /** @format int64 */
  id: number
  invitation_token: string
  invitee_email: string
  invitee_name: string
  message?: string | null
  /** @format int64 */
  project_id: number
  sent_at?: string | null
}

export interface ProjectInvitationDetails {
  invitation: ProjectInvitation
  project: Project
}

export interface ResetPasswordRequest {
  password: string
  token: string
}

export interface SignUpRequest {
  email: string
  invite_token?: string | null
  password: string
}

export interface UserPermissions {
  can_create_projects: boolean
  first_use: boolean
  is_admin: boolean
  signup_enabled: boolean
}

import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, HeadersDefaults, ResponseType } from "axios"
import axios from "axios"

export type QueryParamsType = Record<string | number, any>

export interface FullRequestParams extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean
  /** request path */
  path: string
  /** content type of request body */
  type?: ContentType
  /** query params */
  query?: QueryParamsType
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType
  /** request body */
  body?: unknown
}

export type RequestParams = Omit<FullRequestParams, "body" | "method" | "query" | "path">

export interface ApiConfig<SecurityDataType = unknown> extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (securityData: SecurityDataType | null) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void
  secure?: boolean
  format?: ResponseType
}

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance
  private securityData: SecurityDataType | null = null
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"]
  private secure?: boolean
  private format?: ResponseType

  constructor({ securityWorker, secure, format, ...axiosConfig }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || "",
    })
    this.secure = secure
    this.format = format
    this.securityWorker = securityWorker
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data
  }

  protected mergeRequestParams(params1: AxiosRequestConfig, params2?: AxiosRequestConfig): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method)

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method && this.instance.defaults.headers[method.toLowerCase() as keyof HeadersDefaults]) || {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    }
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem)
    } else {
      return `${formItem}`
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key]
      const propertyContent: any[] = property instanceof Array ? property : [property]

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File
        formData.append(key, isFileType ? formItem : this.stringifyFormItem(formItem))
      }

      return formData
    }, new FormData())
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.secure) && this.securityWorker && (await this.securityWorker(this.securityData))) || {}
    const requestParams = this.mergeRequestParams(params, secureParams)
    const responseFormat = format || this.format || undefined

    if (type === ContentType.FormData && body && body !== null && typeof body === "object") {
      body = this.createFormData(body as Record<string, unknown>)
    }

    if (type === ContentType.Text && body && body !== null && typeof body !== "string") {
      body = JSON.stringify(body)
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { "Content-Type": type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    })
  }
}

/**
 * @title decommodify
 * @version 0.1.0
 * @license
 */
export class Api<SecurityDataType extends unknown> extends HttpClient<SecurityDataType> {
  api = {
    /**
     * No description
     *
     * @name GetCurrentUser
     * @request GET:/api/auth/current_user
     */
    getCurrentUser: (params: RequestParams = {}) =>
      this.request<LoginResponse | null, any>({
        path: `/api/auth/current_user`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @name ForgotPassword
     * @request POST:/api/auth/forgot_password
     */
    forgotPassword: (data: ForgotPasswordRequest, params: RequestParams = {}) =>
      this.request<string, string>({
        path: `/api/auth/forgot_password`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @name LogOut
     * @request POST:/api/auth/log_out
     */
    logOut: (params: RequestParams = {}) =>
      this.request<any, string>({
        path: `/api/auth/log_out`,
        method: "POST",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @name Login
     * @request POST:/api/auth/login
     */
    login: (data: Credentials, params: RequestParams = {}) =>
      this.request<LoginResponse, string>({
        path: `/api/auth/login`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @name ResetPassword
     * @request POST:/api/auth/reset_password
     */
    resetPassword: (data: ResetPasswordRequest, params: RequestParams = {}) =>
      this.request<string, string>({
        path: `/api/auth/reset_password`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @name SignUp
     * @request POST:/api/auth/sign_up
     */
    signUp: (data: SignUpRequest, params: RequestParams = {}) =>
      this.request<any, string>({
        path: `/api/auth/sign_up`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @name UserPermissions
     * @request GET:/api/auth/user_permissions
     */
    userPermissions: (params: RequestParams = {}) =>
      this.request<UserPermissions | null, any>({
        path: `/api/auth/user_permissions`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @name HealthCheck
     * @request GET:/api/dev/health
     */
    healthCheck: (params: RequestParams = {}) =>
      this.request<string, any>({
        path: `/api/dev/health`,
        method: "GET",
        ...params,
      }),

    /**
     * No description
     *
     * @name GetVisibleProjects
     * @request GET:/api/my_user/projects/visible
     */
    getVisibleProjects: (params: RequestParams = {}) =>
      this.request<Project[], any>({
        path: `/api/my_user/projects/visible`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @name CreateProject
     * @request POST:/api/projects
     */
    createProject: (data: NewProjectData, params: RequestParams = {}) =>
      this.request<Project, CreateProjectError | string>({
        path: `/api/projects`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @name InvitePerson
     * @request POST:/api/projects/{project_id}/invitations/invitation/new
     */
    invitePerson: (projectId: number, data: InvitePersonRequest, params: RequestParams = {}) =>
      this.request<InvitePersonResponse, string>({
        path: `/api/projects/${projectId}/invitations/invitation/new`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @name AcceptInvitation
     * @request POST:/api/projects/{project_id}/invitations/invitation/{token}/accept
     */
    acceptInvitation: (projectId: number, token: string, params: RequestParams = {}) =>
      this.request<any, string>({
        path: `/api/projects/${projectId}/invitations/invitation/${token}/accept`,
        method: "POST",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @name GetMyState
     * @request GET:/api/projects/{project_id}/my_person
     */
    getMyState: (projectId: number, params: RequestParams = {}) =>
      this.request<MyInitialData, any>({
        path: `/api/projects/${projectId}/my_person`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @name UpdateProject
     * @request PUT:/api/projects/{project_id}/my_project
     */
    updateProject: (projectId: number, data: Project, params: RequestParams = {}) =>
      this.request<AppEvent[], any>({
        path: `/api/projects/${projectId}/my_project`,
        method: "PUT",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @name GetProjectState
     * @request GET:/api/projects/{project_id}/my_project/state
     */
    getProjectState: (projectId: number, params: RequestParams = {}) =>
      this.request<InitialData, any>({
        path: `/api/projects/${projectId}/my_project/state`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @name UpdatePerson
     * @request PUT:/api/projects/{project_id}/people/{person_id}
     */
    updatePerson: (projectId: number, personId: number, data: Person, params: RequestParams = {}) =>
      this.request<AppEvent[], any>({
        path: `/api/projects/${projectId}/people/${personId}`,
        method: "PUT",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @name HealthCheck2
     * @request GET:/api/public/health
     * @originalName healthCheck
     * @duplicate
     */
    healthCheck2: (params: RequestParams = {}) =>
      this.request<string, any>({
        path: `/api/public/health`,
        method: "GET",
        ...params,
      }),

    /**
     * No description
     *
     * @name GetProjectBySlug
     * @request GET:/api/public/projects/by_slug/{project_slug}
     */
    getProjectBySlug: (projectSlug: string, params: RequestParams = {}) =>
      this.request<Project, any>({
        path: `/api/public/projects/by_slug/${projectSlug}`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @name GetInvitation
     * @request GET:/api/public/projects/{project_slug}/invitation/{token}
     */
    getInvitation: (projectSlug: string, token: string, params: RequestParams = {}) =>
      this.request<ProjectInvitationDetails, string>({
        path: `/api/public/projects/${projectSlug}/invitation/${token}`,
        method: "GET",
        format: "json",
        ...params,
      }),
  }
}
