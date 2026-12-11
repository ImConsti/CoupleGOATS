"use client";

import "./profileEditor.css";
import {useEffect, useRef, useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {homePathForRole} from "@/lib/auth";
import ProfileForm, {PROFILE_FORM_ID} from "@/components/profileForm";
import {ApiError} from "@/lib/shelterAnimals";
import {
    fetchMyProfile,
    hasProfileChanges,
    profileToFormValues,
    updateMyProfile,
    validateProfileForm,
    type ProfileFormErrors,
    type ProfileFormValues,
    type ProfileRole,
} from "@/lib/profile";

type LoadState = "loading" | "ready" | "error";
type ErrorKind = "unauthorized" | "notFound" | "failed";

function errorKindOf(error: unknown): ErrorKind {
    if (error instanceof ApiError) {
        if (error.status === 401 || error.status === 403) return "unauthorized";
        if (error.status === 404) return "notFound";
    }
    return "failed";
}

const ERROR_TEXTS: Record<ErrorKind, string> = {
    unauthorized: "Deine Sitzung ist abgelaufen oder du hast keine Berechtigung. Bitte melde dich erneut an.",
    notFound: "Dein Profil wurde nicht gefunden. Bitte melde dich erneut an.",
    failed: "Das Profil konnte nicht geladen werden. Bitte prüfe deine Verbindung.",
};

const TEXTS: Record<ProfileRole, {eyebrow: string; subtitle: string}> = {
    user: {
        eyebrow: "Mein Profil",
        subtitle: "Halte deine Daten aktuell, damit Tierheime dich erreichen und zu deinem Zuhause passende Tiere vorschlagen können.",
    },
    shelter: {
        eyebrow: "Tierheim-Profil",
        subtitle: "Halte die Daten deines Tierheims aktuell, damit Adoptierende dich finden und erreichen können.",
    },
};

function formatMemberSince(iso: string | undefined): string | null {
    if (!iso) return null;
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString("de-DE", {day: "numeric", month: "long", year: "numeric"});
}

export default function ProfileEditor({role}: {role: ProfileRole}) {
    const router = useRouter();
    const [initial, setInitial] = useState<ProfileFormValues | null>(null);
    const [values, setValues] = useState<ProfileFormValues | null>(null);
    const [createdAt, setCreatedAt] = useState<string>();
    const [errors, setErrors] = useState<ProfileFormErrors>({});
    const [isSaved, setIsSaved] = useState(false);

    const [loadState, setLoadState] = useState<LoadState>("loading");
    const [errorKind, setErrorKind] = useState<ErrorKind>("failed");
    const [reloadKey, setReloadKey] = useState(0);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const isSubmittingRef = useRef(false);

    useEffect(() => {
        let cancelled = false;
        fetchMyProfile(role)
            .then((profile) => {
                if (cancelled) return;
                const loaded = profileToFormValues(role, profile);
                setInitial(loaded);
                setValues(loaded);
                setCreatedAt(profile.createdAt);
                setLoadState("ready");
            })
            .catch((error) => {
                if (cancelled) return;
                setErrorKind(errorKindOf(error));
                setLoadState("error");
            });
        return () => {
            cancelled = true;
        };
    }, [role, reloadKey]);

    function handleRetry() {
        setLoadState("loading");
        setReloadKey((key) => key + 1);
    }

    function handleChange(next: ProfileFormValues) {
        setValues(next);
        setIsSaved(false);
    }

    function handleCancel() {
        router.push(homePathForRole(role));
    }

    function handleReset() {
        if (!initial) return;
        setValues(initial);
        setErrors({});
        setIsSaved(false);
    }

    async function handleSubmit() {
        if (isSubmittingRef.current || !values || !initial) return;

        const validationErrors = validateProfileForm(role, values);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            setIsSaved(false);
            return;
        }
        if (!hasProfileChanges(role, initial, values)) return;

        isSubmittingRef.current = true;
        setIsSubmitting(true);
        setErrors({});
        setIsSaved(false);

        const result = await updateMyProfile(role, initial, values);

        if (result.ok) {
            const saved = profileToFormValues(role, result.profile);
            setInitial(saved);
            setValues(saved);
            setCreatedAt(result.profile.createdAt);
            setIsSaved(true);
            window.scrollTo({top: 0, behavior: "smooth"});
        } else {
            setErrors(result.errors);
            if (result.errors.form) window.scrollTo({top: 0, behavior: "smooth"});
        }

        isSubmittingRef.current = false;
        setIsSubmitting(false);
    }

    const isReady = loadState === "ready" && values !== null && initial !== null;
    const isDirty = isReady && hasProfileChanges(role, initial, values);
    const memberSince = formatMemberSince(createdAt);
    const texts = TEXTS[role];

    return (
        <div className="profileEditor">
            <header className="profileEditorHeader">
                <div>
                    <p className="profileEditorEyebrow">{texts.eyebrow}</p>
                    <h1 className="profileEditorTitle">Profil bearbeiten</h1>
                    <p className="profileEditorSubtitle">{texts.subtitle}</p>
                    {memberSince && <p className="profileEditorMeta">Mitglied seit {memberSince}</p>}
                </div>
                <div className="profileEditorHeaderActions">
                    {/* TODO: Löschen ist noch nicht angebunden (im Backend gibt es dafür noch keinen Endpunkt). */}
                    <button
                        type="button"
                        className="profileEditorDeleteButton"
                        disabled
                        title="Löschen ist noch nicht verfügbar"
                    >
                        Account löschen
                    </button>
                    <button
                        type="submit"
                        form={PROFILE_FORM_ID}
                        className={isDirty ? "profileEditorHeaderButton" : "profileEditorHeaderButton profileEditorHeaderButtonIdle"}
                        disabled={isSubmitting || !isDirty}
                    >
                        {isSubmitting ? "Wird gespeichert…" : "Änderungen speichern"}
                    </button>
                </div>
            </header>

            {isSaved && (
                <div className="profileEditorSuccess" role="status">Deine Änderungen wurden gespeichert.</div>
            )}

            {loadState === "loading" && (
                <p className="profileEditorStatus" role="status">Profil wird geladen…</p>
            )}

            {loadState === "error" && (
                <div className="profileEditorStatus profileEditorStatusError" role="alert">
                    <p>{ERROR_TEXTS[errorKind]}</p>
                    {errorKind === "failed" && (
                        <button type="button" className="profileEditorRetry" onClick={handleRetry}>Erneut versuchen</button>
                    )}
                    {errorKind !== "failed" && (
                        <Link href="/auth/login" className="profileEditorRetry">Zur Anmeldung</Link>
                    )}
                </div>
            )}

            {isReady && (
                <ProfileForm
                    role={role}
                    values={values}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onReset={handleReset}
                    onCancel={handleCancel}
                    errors={errors}
                    isSubmitting={isSubmitting}
                    isDirty={isDirty}
                />
            )}
        </div>
    );
}
