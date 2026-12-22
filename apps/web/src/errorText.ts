import type { ApiError } from "@offscript/shared";
import i18n from "./i18n";

export const errorText = ({ code, params }: ApiError) => i18n.t(`errors.${code}`, params);
