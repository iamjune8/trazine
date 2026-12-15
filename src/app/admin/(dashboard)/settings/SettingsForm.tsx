import { AdminCheckboxField, AdminTextField } from "@/components/admin/ui/AdminField";
import { AdminButton } from "@/components/admin/ui/AdminButton";
import { Card } from "@/components/admin/ui/Card";
import { AdminActionForm } from "@/components/admin/ui/AdminActionForm";
import type { AdminFormAction } from "@/lib/admin/formState";

export function SettingsForm({
  action,
  defaultValues,
}: {
  action: AdminFormAction;
  defaultValues: {
    phone: string;
    email: string;
    address_line1: string;
    address_line2: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
    hours: string;
    show_package_prices?: boolean | null;
  };
}) {
  return (
    <Card className="mt-8 max-w-2xl p-6 sm:p-8">
      <AdminActionForm action={action} className="space-y-6">
        <AdminTextField
          label="Phone number"
          name="phone"
          required
          defaultValue={defaultValues.phone}
          hint="One number for the whole site — shown in the header, footer, contact page and every Call/WhatsApp button. Include the country code, e.g. +91 96768 50085. WhatsApp links and click-to-call both derive from this single field."
        />
        <AdminTextField
          label="Email"
          name="email"
          type="email"
          required
          defaultValue={defaultValues.email}
          hint="Shown on the contact page, footer and header. Lead-notification emails (where enquiries land internally) are a separate setting your developer configures — this one is only what visitors see."
        />
        <AdminTextField
          label="Address line 1"
          name="address_line1"
          required
          defaultValue={defaultValues.address_line1}
          hint="Building/unit and street — used in the footer, About and Contact pages, and regenerates the Google map on the Contact page."
        />
        <AdminTextField
          label="Address line 2"
          name="address_line2"
          defaultValue={defaultValues.address_line2}
        />
        <div className="grid gap-6 sm:grid-cols-2">
          <AdminTextField
            label="City"
            name="city"
            required
            defaultValue={defaultValues.city}
          />
          <AdminTextField
            label="State"
            name="state"
            required
            defaultValue={defaultValues.state}
          />
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <AdminTextField
            label="Postal code"
            name="postal_code"
            required
            defaultValue={defaultValues.postal_code}
          />
          <AdminTextField
            label="Country"
            name="country"
            required
            defaultValue={defaultValues.country}
          />
        </div>
        <AdminTextField
          label="Business hours"
          name="hours"
          defaultValue={defaultValues.hours}
          hint="Free text, shown as-is — e.g. Monday – Saturday, 10:00 – 19:00 IST."
        />

        <div className="border-t border-admin-border-soft pt-6">
          <AdminCheckboxField
            label="Show package prices on the website"
            name="show_package_prices"
            defaultChecked={defaultValues.show_package_prices === true}
            hint="Controls every package price on the public site — the Packages listing, package cards on destination pages, the price and total on each package page, and the price in search-engine data. When off, visitors see an enquire-for-price prompt instead. Prices you've entered on each package are kept either way."
          />
        </div>

        <AdminButton type="submit" icon="check" withArrow>
          Save changes
        </AdminButton>
      </AdminActionForm>
    </Card>
  );
}
