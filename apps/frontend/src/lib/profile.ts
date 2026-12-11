import {getToken} from "@/lib/auth";
import {ApiError} from "@/lib/shelterAnimals";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export type ProfileRole = "user" | "shelter";
export type HouseType = "apartment" | "house";

export type UserProfile = {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    streetAddress: string;
    postalCode: string;
    city: string;
    isAdmin: boolean;
    houseType: HouseType;
    hasGarden: boolean;
    hasChildren: boolean;
    roamingPossible: boolean;
    createdAt: string;
    updatedAt: string;
};

export type ShelterProfile = {
    id: string;
    name: string;
    email: string;
    streetAddress: string;
    postalCode: string;
    city: string;
    createdAt: string;
    updatedAt: string;
};

export type Profile = UserProfile | ShelterProfile;

export type ProfileFormValues = {
    firstName: string;
    lastName: string;
    name: string;
    email: string;
    streetAddress: string;
    postalCode: string;
    city: string;
    houseType: HouseType;
    hasGarden: boolean;
    hasChildren: boolean;
    roamingPossible: boolean;
};

export type ProfileFormErrors = Partial<Record<keyof ProfileFormValues, string>> & {form?: string};

export const emptyProfileForm: ProfileFormValues = {
    firstName: "",
    lastName: "",
    name: "",
    email: "",
    streetAddress: "",
    postalCode: "",
    city: "",
    houseType: "apartment",
    hasGarden: false,
    hasChildren: false,
    roamingPossible: false,
};

export const HOUSE_TYPE_OPTIONS: {value: HouseType; label: string}[] = [
    {value: "apartment", label: "Wohnung"},
    {value: "house", label: "Haus"},
];

export const MAX_EMAIL_LENGTH = 254;
export const POSTAL_CODE_LENGTH = 5;

const PROFILE_URLS: Record<ProfileRole, string> = {
    user: `${API_URL}/api/v1/users/me`,
    shelter: `${API_URL}/api/v1/shelters/me`,
};

const PROFILE_FIELDS: Record<ProfileRole, (keyof ProfileFormValues)[]> = {
    user: [
        "firstName",
        "lastName",
        "email",
        "streetAddress",
        "postalCode",
        "city",
        "houseType",
        "hasGarden",
        "hasChildren",
        "roamingPossible",
    ],
    shelter: ["name", "email", "streetAddress", "postalCode", "city"],
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function normalizeValue(field: keyof ProfileFormValues, value: string | boolean): string | boolean {
    if (typeof value !== "string") return value;
    const trimmed = value.trim();
    return field === "email" ? trimmed.toLowerCase() : trimmed;
}

export function profileToFormValues(role: ProfileRole, profile: Profile): ProfileFormValues {
    const base: ProfileFormValues = {
        ...emptyProfileForm,
        email: profile.email,
        streetAddress: profile.streetAddress,
        postalCode: profile.postalCode,
        city: profile.city,
    };

    if (role === "shelter") {
        return {...base, name: (profile as ShelterProfile).name};
    }

    const user = profile as UserProfile;
    return {
        ...base,
        firstName: user.firstName,
        lastName: user.lastName,
        houseType: user.houseType,
        hasGarden: user.hasGarden,
        hasChildren: user.hasChildren,
        roamingPossible: user.roamingPossible,
    };
}

export function validateProfileForm(role: ProfileRole, values: ProfileFormValues): ProfileFormErrors {
    const errors: ProfileFormErrors = {};

    if (role === "user") {
        if (!values.firstName.trim()) errors.firstName = "Bitte gib deinen Vornamen ein.";
        if (!values.lastName.trim()) errors.lastName = "Bitte gib deinen Nachnamen ein.";
    } else if (!values.name.trim()) {
        errors.name = "Bitte gib den Namen des Tierheims ein.";
    }

    const email = values.email.trim();
    if (!email) errors.email = "Bitte gib eine E-Mail-Adresse ein.";
    else if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
        errors.email = "Bitte gib eine gültige E-Mail-Adresse ein.";
    }

    if (!values.streetAddress.trim()) errors.streetAddress = "Bitte gib Straße und Hausnummer ein.";

    if (!new RegExp(`^\\d{${POSTAL_CODE_LENGTH}}$`).test(values.postalCode)) {
        errors.postalCode = `Die Postleitzahl muss aus ${POSTAL_CODE_LENGTH} Ziffern bestehen.`;
    }

    if (!values.city.trim()) errors.city = "Bitte gib einen Ort ein.";

    return errors;
}

export function buildProfileChanges(
    role: ProfileRole,
    initial: ProfileFormValues,
    current: ProfileFormValues,
): Record<string, string | boolean> {
    const changes: Record<string, string | boolean> = {};
    for (const field of PROFILE_FIELDS[role]) {
        const next = normalizeValue(field, current[field]);
        if (next !== normalizeValue(field, initial[field])) changes[field] = next;
    }
    return changes;
}

export function hasProfileChanges(
    role: ProfileRole,
    initial: ProfileFormValues,
    current: ProfileFormValues,
): boolean {
    return Object.keys(buildProfileChanges(role, initial, current)).length > 0;
}

function authHeaders(): Record<string, string> {
    return {Authorization: `Bearer ${getToken() ?? ""}`};
}

export async function fetchMyProfile(role: ProfileRole): Promise<Profile> {
    const response = await fetch(PROFILE_URLS[role], {headers: authHeaders()});
    if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new ApiError(response.status, data?.error?.message);
    }
    return response.json() as Promise<Profile>;
}

export type UpdateProfileResult =
    | {ok: true; profile: Profile}
    | {
        ok: false;
        kind: "validation" | "conflict" | "auth" | "notFound" | "server" | "network";
        errors: ProfileFormErrors;
    };

function mapValidationMessage(role: ProfileRole, message: string): ProfileFormErrors {
    const errors: ProfileFormErrors = {};
    const fields = PROFILE_FIELDS[role];
    for (const part of message.split(";")) {
        const field = part.trim().replace(/^invalid\s+/, "").split(",")[0].trim() as keyof ProfileFormValues;
        if (fields.includes(field)) errors[field] = "Dieser Wert wurde vom Server abgelehnt. Bitte prüfe deine Eingabe.";
    }
    if (Object.keys(errors).length === 0) {
        errors.form = "Das Profil konnte nicht gespeichert werden. Bitte prüfe deine Eingaben.";
    }
    return errors;
}

export async function updateMyProfile(
    role: ProfileRole,
    initial: ProfileFormValues,
    current: ProfileFormValues,
): Promise<UpdateProfileResult> {
    const changes = buildProfileChanges(role, initial, current);

    let response: Response;
    try {
        response = await fetch(PROFILE_URLS[role], {
            method: "PATCH",
            headers: {"Content-Type": "application/json", ...authHeaders()},
            body: JSON.stringify(changes),
        });
    } catch {
        return {
            ok: false,
            kind: "network",
            errors: {form: "Der Server ist nicht erreichbar. Bitte prüfe deine Verbindung und versuche es erneut."},
        };
    }

    if (response.ok) return {ok: true, profile: (await response.json()) as Profile};

    if (response.status === 401 || response.status === 403) {
        return {
            ok: false,
            kind: "auth",
            errors: {form: "Deine Sitzung ist abgelaufen oder du hast keine Berechtigung. Bitte melde dich erneut an."},
        };
    }
    if (response.status === 404) {
        return {ok: false, kind: "notFound", errors: {form: "Dein Profil wurde nicht gefunden."}};
    }
    if (response.status === 409) {
        return {
            ok: false,
            kind: "conflict",
            errors: {email: "Mit dieser E-Mail-Adresse existiert bereits ein Account."},
        };
    }

    if (response.status === 400) {
        const data = await response.json().catch(() => null);
        const message: string = data?.error?.message ?? "";
        return {ok: false, kind: "validation", errors: mapValidationMessage(role, message)};
    }

    return {
        ok: false,
        kind: "server",
        errors: {form: "Beim Speichern ist ein Serverfehler aufgetreten. Bitte versuche es später erneut."},
    };
}
