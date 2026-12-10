import * as Context from "effect/Context";
import * as Request from "effect/Request";
import * as Schema from "effect/Schema";
import * as SchemaGetter from "effect/SchemaGetter";

import { GroupsContract } from "../../groups/contracts";
import { SharedAccountsContract } from "../../shared-accounts/contracts";
import { UsersContract } from "../../users/contract";
import { StringFromUnknown } from "../../utils";

import type { HttpClientError } from "effect/http/HttpClientError";
import type { HttpClientRequest } from "effect/http/HttpClientRequest";
import type { HttpClientResponse } from "effect/http/HttpClientResponse";
import type * as Struct from "effect/Struct";
import type { Actor } from "../../actors";
import type { ActorsContract } from "../../actors/contract";
import type { Oauth } from "../../oauth";
import type { ServiceShape } from "./layer";

export const sharedAccountPropertySchemas = {
  "access-groups": Schema.String.pipe(
    Schema.decodeTo(GroupsContract.Name.pipe(Schema.Array), {
      decode: SchemaGetter.split(),
      encode: SchemaGetter.forbiddenEncoding,
    }),
  ),
  "access-users": Schema.String.pipe(
    Schema.decodeTo(UsersContract.Username.pipe(Schema.Array), {
      decode: SchemaGetter.split(),
      encode: SchemaGetter.forbiddenEncoding,
    }),
  ),
  "account-id": SharedAccountsContract.PapercutMfId,
  balance: Schema.Finite,
  "comment-option": Schema.Literals(["NO_COMMENT", "COMMENT_REQUIRED", "COMMENT_OPTIONAL"]),
  disabled: Schema.Boolean,
  "invoice-option": Schema.Literals([
    "ALWAYS_INVOICE",
    "NEVER_INVOICE",
    "USER_CHOICE_ON",
    "USER_CHOICE_OFF",
  ]),
  notes: Schema.String,
  "overdraft-amount": Schema.Finite,
  pin: StringFromUnknown,
  restricted: Schema.Boolean,
} as const;
export type SharedAccountPropertySchemas = typeof sharedAccountPropertySchemas;

export interface KeyedSharedAccountPropertySchema extends Struct.Lambda {
  <TSharedAccountPropertyKey extends keyof SharedAccountPropertySchemas>(
    sharedAccountPropertyKey: TSharedAccountPropertyKey,
  ): SharedAccountPropertySchemas[TSharedAccountPropertyKey];
  readonly "~lambda.out": this["~lambda.in"] extends keyof SharedAccountPropertySchemas
    ? SharedAccountPropertySchemas[this["~lambda.in"]]
    : never;
}

export class PapercutMfApiRequest extends Request.Class<
  HttpClientRequest,
  HttpClientResponse,
  ActorsContract.ForbiddenActorError | HttpClientError | Schema.SchemaError,
  Actor | Oauth.AccessToken
> {}

export class PapercutMfApi extends Context.Service<PapercutMfApi, ServiceShape>()(
  "@printdesk/core/papercut-mf/Api",
) {}
