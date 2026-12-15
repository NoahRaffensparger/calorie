// FatSecret wants barcodes as GTIN-13: 13 digits, zero-padded on the left.
// UPC-A (12), EAN-13 (13) and EAN-8 (8) pad directly; UPC-E (8, starts with 0 or 1)
// must first be expanded to its UPC-A form.

/** Expand an 8-digit UPC-E code to its 12-digit UPC-A equivalent. */
export function upcEToUpcA(upce: string): string {
    const [system, d1, d2, d3, d4, d5, d6, check] = upce.split("");
    let body: string;
    switch (d6) {
        case "0":
        case "1":
        case "2":
            body = `${d1}${d2}${d6}0000${d3}${d4}${d5}`;
            break;
        case "3":
            body = `${d1}${d2}${d3}00000${d4}${d5}`;
            break;
        case "4":
            body = `${d1}${d2}${d3}${d4}00000${d5}`;
            break;
        default:
            body = `${d1}${d2}${d3}${d4}${d5}0000${d6}`;
    }
    return `${system}${body}${check}`;
}

/** GTIN check digit is valid (works for any length: last digit checks the rest). */
export function hasValidCheckDigit(code: string): boolean {
    const digits = code.split("").map(Number);
    const check = digits.pop()!;
    const total = digits
        .reverse()
        .reduce((acc, digit, i) => acc + digit * (i % 2 === 0 ? 3 : 1), 0);
    return (10 - (total % 10)) % 10 === check;
}

/**
 * Normalize a scanned or typed barcode to GTIN-13, or null if it isn't a valid product code.
 * `format` is the scanner's reported format, used to tell UPC-E apart from EAN-8.
 */
export function toGtin13(raw: string, format?: "UPC_E" | string): string | null {
    let code = raw.replace(/\D/g, "");
    if (format === "UPC_E" && code.length === 8) code = upcEToUpcA(code);
    if (![8, 12, 13].includes(code.length) || !hasValidCheckDigit(code)) return null;
    return code.padStart(13, "0");
}
