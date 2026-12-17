import mongoose, { Schema, Document, Model } from "mongoose";

export interface INavItemChild {
  label: string;
  href: string;
  order: number;
  visible: boolean;
}

export interface INavItem extends Document {
  label: string;
  href: string;
  /** "page" = plain link, "dropdown" = has children, "auto" = children auto-sourced */
  type: "page" | "dropdown" | "auto";
  /** For "auto" dropdowns, the source collection (e.g. "clubs") */
  autoSource?: string;
  children: INavItemChild[];
  order: number;
  visible: boolean;
  /** Core system items may not be deleted, only renamed/reordered/hidden */
  isSystem: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NavItemChildSchema = new Schema<INavItemChild>(
  {
    label: { type: String, required: true },
    href: { type: String, required: true },
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
  },
  { _id: false }
);

const NavItemSchema = new Schema<INavItem>(
  {
    label: { type: String, required: true },
    href: { type: String, required: true },
    type: { type: String, enum: ["page", "dropdown", "auto"], default: "page" },
    autoSource: { type: String, default: null },
    children: { type: [NavItemChildSchema], default: [] },
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
    isSystem: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const NavItemModel: Model<INavItem> =
  mongoose.models.NavItem ||
  mongoose.model<INavItem>("NavItem", NavItemSchema);

// Earlier first-load races left multiple copies of the built-in links.
// Prefer the last edited copy, including edits that hide an item.
export async function readNavItems() {
  const docs = await NavItemModel.find().sort({ updatedAt: -1, _id: 1 }).lean<INavItem[]>();
  const seen = new Set<string>();
  return docs.filter(item => {
    if (!item.isSystem) return true;
    if (seen.has(item.href)) return false;
    seen.add(item.href);
    return true;
  }).sort((a, b) => a.order - b.order);
}
