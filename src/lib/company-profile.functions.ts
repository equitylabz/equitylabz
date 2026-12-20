import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { profileTickerSchema } from "./company-profile";
import { fetchCompanyProfile } from "./company-profile.server";

// Open to guests on purpose: it returns one public company or ETF reference record and nothing else.
export const readCompanyProfile = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ ticker: profileTickerSchema }).parse(d))
  .handler(async ({ data }) => fetchCompanyProfile(data.ticker));
