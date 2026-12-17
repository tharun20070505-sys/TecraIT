import { SiteSettingsModel } from "@/models";
import { siteSettings } from "@/data/site";
import { connectToDatabase } from "./mongodb";

export async function getSettings() {
  try {
    if ((await connectToDatabase()).isConnected) return await SiteSettingsModel.findOne().lean();
  } catch {
    console.warn("Unable to load public settings");
  }
  return null;
}

export async function getOffice() {
  const settings = await getSettings();
  const office = siteSettings.departmentOffice;
  return {
    ...office,
    phone: settings?.officePhone || office.phone,
    address: settings?.officeAddress || office.address,
    email: settings?.officeEmail || office.email,
    officeHours: settings?.officeHours || office.officeHours,
  };
}
