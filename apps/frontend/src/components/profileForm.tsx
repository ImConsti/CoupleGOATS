"use client";

import {useId, type FormEvent} from "react";
import "./profileForm.css";
import {
    HOUSE_TYPE_OPTIONS,
    MAX_EMAIL_LENGTH,
    POSTAL_CODE_LENGTH,
    type HouseType,
    type ProfileFormErrors,
    type ProfileFormValues,
    type ProfileRole,
} from "@/lib/profile";

export const PROFILE_FORM_ID = "profile-form";

type ProfileFormProps = {
    role: ProfileRole;
    values: ProfileFormValues;
    onChange: (values: ProfileFormValues) => void;
    onSubmit: () => void;
    onReset: () => void;
    onCancel: () => void;
    errors?: ProfileFormErrors;
    isSubmitting?: boolean;
    isDirty?: boolean;
    formId?: string;
};

export default function ProfileForm({
    role,
    values,
    onChange,
    onSubmit,
    onReset,
    onCancel,
    errors = {},
    isSubmitting = false,
    isDirty = false,
    formId = PROFILE_FORM_ID,
}: ProfileFormProps) {
    const uid = useId();
    const id = (field: string) => `${uid}-${field}`;

    function update<K extends keyof ProfileFormValues>(field: K, value: ProfileFormValues[K]) {
        onChange({...values, [field]: value});
    }

    function handleSubmit(event: FormEvent) {
        event.preventDefault();
        if (!isSubmitting) onSubmit();
    }

    const describedBy = (field: keyof ProfileFormValues) => (errors[field] ? `${id(field)}-error` : undefined);

    function renderError(field: keyof ProfileFormValues) {
        const message = errors[field];
        return message ? <p id={`${id(field)}-error`} className="profileFormError">{message}</p> : null;
    }

    return (
        <form id={formId} className="profileForm" onSubmit={handleSubmit} noValidate>
            {errors.form && (
                <div className="profileFormAlert" role="alert">{errors.form}</div>
            )}

            <section className="profileFormCard" aria-labelledby={id("account-title")}>
                <p className="profileFormEyebrow">{role === "user" ? "Persönliche Daten" : "Tierheim"}</p>
                <h2 id={id("account-title")} className="profileFormTitle">Name & Kontakt</h2>
                <p className="profileFormHint"><span aria-hidden="true">*</span> Pflichtfeld</p>

                <div className="profileFormGrid">
                    {role === "user" ? (
                        <>
                            <div className="profileFormField">
                                <label htmlFor={id("firstName")} className="profileFormLabel">Vorname <span aria-hidden="true">*</span></label>
                                <input
                                    id={id("firstName")} type="text" className="profileFormInput" required aria-required="true" autoComplete="given-name" value={values.firstName} disabled={isSubmitting}
                                    aria-invalid={!!errors.firstName} aria-describedby={describedBy("firstName")}
                                    onChange={(e) => update("firstName", e.target.value)}
                                />
                                {renderError("firstName")}
                            </div>

                            <div className="profileFormField">
                                <label htmlFor={id("lastName")} className="profileFormLabel">Nachname <span aria-hidden="true">*</span></label>
                                <input
                                    id={id("lastName")} type="text" className="profileFormInput" required aria-required="true" autoComplete="family-name" value={values.lastName} disabled={isSubmitting}
                                    aria-invalid={!!errors.lastName} aria-describedby={describedBy("lastName")}
                                    onChange={(e) => update("lastName", e.target.value)}
                                />
                                {renderError("lastName")}
                            </div>
                        </>
                    ) : (
                        <div className="profileFormField profileFormFieldWide">
                            <label htmlFor={id("name")} className="profileFormLabel">Name des Tierheims <span aria-hidden="true">*</span></label>
                            <input
                                id={id("name")} type="text" className="profileFormInput" required aria-required="true" autoComplete="organization" value={values.name} disabled={isSubmitting}
                                aria-invalid={!!errors.name} aria-describedby={describedBy("name")}
                                onChange={(e) => update("name", e.target.value)}
                            />
                            {renderError("name")}
                        </div>
                    )}

                    <div className="profileFormField profileFormFieldWide">
                        <label htmlFor={id("email")} className="profileFormLabel">E-Mail <span aria-hidden="true">*</span></label>
                        <input
                            id={id("email")} type="email" className="profileFormInput" required aria-required="true"
                            maxLength={MAX_EMAIL_LENGTH} autoComplete="email" placeholder="you@example.com"
                            value={values.email} disabled={isSubmitting}
                            aria-invalid={!!errors.email} aria-describedby={describedBy("email")}
                            onChange={(e) => update("email", e.target.value)}
                        />
                        {renderError("email")}
                    </div>
                </div>
            </section>

            <section className="profileFormCard" aria-labelledby={id("address-title")}>
                <p className="profileFormEyebrow">Adresse</p>
                <h2 id={id("address-title")} className="profileFormTitle">Wo findet man dich?</h2>

                <div className="profileFormGrid">
                    <div className="profileFormField profileFormFieldWide">
                        <label htmlFor={id("streetAddress")} className="profileFormLabel">Straße und Hausnummer <span aria-hidden="true">*</span></label>
                        <input
                            id={id("streetAddress")} type="text" className="profileFormInput" required aria-required="true" autoComplete="street-address" placeholder="Musterstraße 1"
                            value={values.streetAddress} disabled={isSubmitting}
                            aria-invalid={!!errors.streetAddress} aria-describedby={describedBy("streetAddress")}
                            onChange={(e) => update("streetAddress", e.target.value)}
                        />
                        {renderError("streetAddress")}
                    </div>

                    <div className="profileFormField">
                        <label htmlFor={id("postalCode")} className="profileFormLabel">PLZ <span aria-hidden="true">*</span></label>
                        <input
                            id={id("postalCode")} type="text" inputMode="numeric" className="profileFormInput" required aria-required="true"
                            maxLength={POSTAL_CODE_LENGTH} autoComplete="postal-code" placeholder="12345"
                            value={values.postalCode} disabled={isSubmitting}
                            aria-invalid={!!errors.postalCode} aria-describedby={describedBy("postalCode")}
                            onChange={(e) => update("postalCode", e.target.value.replace(/\D/g, ""))}
                        />
                        {renderError("postalCode")}
                    </div>

                    <div className="profileFormField">
                        <label htmlFor={id("city")} className="profileFormLabel">Ort <span aria-hidden="true">*</span></label>
                        <input
                            id={id("city")} type="text" className="profileFormInput" required aria-required="true" autoComplete="address-level2" placeholder="Musterstadt"
                            value={values.city} disabled={isSubmitting}
                            aria-invalid={!!errors.city} aria-describedby={describedBy("city")}
                            onChange={(e) => update("city", e.target.value)}
                        />
                        {renderError("city")}
                    </div>
                </div>
            </section>

            {role === "user" && (
                <section className="profileFormCard" aria-labelledby={id("home-title")}>
                    <p className="profileFormEyebrow">Zuhause</p>
                    <h2 id={id("home-title")} className="profileFormTitle">Wohnsituation</h2>

                    <div className="profileFormGrid">
                        <div className="profileFormField">
                            <label htmlFor={id("houseType")} className="profileFormLabel">Wohnsituation</label>
                            <select
                                id={id("houseType")} className="profileFormInput" value={values.houseType} disabled={isSubmitting}
                                aria-invalid={!!errors.houseType} aria-describedby={describedBy("houseType")}
                                onChange={(e) => update("houseType", e.target.value as HouseType)}
                            >
                                {HOUSE_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                            {renderError("houseType")}
                        </div>
                    </div>

                    <div className="profileFormToggles">
                        <label className="profileFormToggle">
                            <input
                                type="checkbox" className="profileFormCheckbox" checked={values.hasGarden} disabled={isSubmitting}
                                onChange={(e) => update("hasGarden", e.target.checked)}
                            />
                            <span>Ich habe einen Garten</span>
                        </label>
                        <label className="profileFormToggle">
                            <input
                                type="checkbox" className="profileFormCheckbox" checked={values.hasChildren} disabled={isSubmitting}
                                onChange={(e) => update("hasChildren", e.target.checked)}
                            />
                            <span>Es leben Kinder in meinem Haushalt</span>
                        </label>
                        <label className="profileFormToggle">
                            <input
                                type="checkbox" className="profileFormCheckbox" checked={values.roamingPossible} disabled={isSubmitting}
                                onChange={(e) => update("roamingPossible", e.target.checked)}
                            />
                            <span>Freigang ist möglich</span>
                        </label>
                    </div>
                </section>
            )}

            <div className="profileFormActions">
                <button type="button" className="profileFormButtonSecondary" onClick={isDirty ? onReset : onCancel} disabled={isSubmitting}>
                    {isDirty ? "Änderungen verwerfen" : "Abbrechen"}
                </button>
                <button
                    type="submit"
                    className={isDirty ? "profileFormButtonPrimary" : "profileFormButtonPrimary profileFormButtonPrimaryIdle"}
                    disabled={isSubmitting || !isDirty}
                >
                    {isSubmitting ? "Wird gespeichert…" : "Änderungen speichern"}
                </button>
            </div>
        </form>
    );
}
