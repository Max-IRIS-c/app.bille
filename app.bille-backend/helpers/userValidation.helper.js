export function validateUserInput(data) {
    const { login, firstname, adminLevel } = data;

    if (
        typeof login !== "string" ||
        typeof firstname !== "string" ||
        typeof adminLevel !== "number"
    ) {
        throw { status: 400, message: "Données incorrectes" };
    }

    return { login, firstname, adminLevel };
}
