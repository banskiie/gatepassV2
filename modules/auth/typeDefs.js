"use strict";
var __makeTemplateObject = (this && this.__makeTemplateObject) || function (cooked, raw) {
    if (Object.defineProperty) { Object.defineProperty(cooked, "raw", { value: raw }); } else { cooked.raw = raw; }
    return cooked;
};
Object.defineProperty(exports, "__esModule", { value: true });
var graphql_tag_1 = require("graphql-tag");
var authTypeDefs = (0, graphql_tag_1.default)(templateObject_1 || (templateObject_1 = __makeTemplateObject(["\n  type LoginResponse {\n    ok: Boolean!\n    message: String!\n    user: User!\n  }\n\n  type Mutation {\n    loginUser(username: String!, password: String!): LoginResponse\n    changePassword(_id: ID!, newPassword: String!): Response\n  }\n"], ["\n  type LoginResponse {\n    ok: Boolean!\n    message: String!\n    user: User!\n  }\n\n  type Mutation {\n    loginUser(username: String!, password: String!): LoginResponse\n    changePassword(_id: ID!, newPassword: String!): Response\n  }\n"])));
exports.default = authTypeDefs;
var templateObject_1;
