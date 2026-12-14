import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { addDays, addMonths, daysSince, formatDate, formatMoney, toISODate, todayISO } from "./date"

// "Today" is fixed so the tests give the same result on any day.
beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 15, 10, 0, 0)) // 15 Dec 2026, local time
})

afterEach(() => {
    vi.useRealTimers()
})

describe("toISODate / todayISO", () => {
    it("pads single-digit months and days", () => {
        expect(toISODate(new Date(2026, 0, 5))).toBe("2026-01-05")
    })

    it("uses the local date for today", () => {
        expect(todayISO()).toBe("2026-12-15")
    })
})

describe("addDays", () => {
    it("adds days within a month", () => {
        expect(addDays("2026-12-15", 7)).toBe("2026-12-22")
    })

    it("rolls over month and year boundaries", () => {
        expect(addDays("2026-12-30", 5)).toBe("2027-01-04")
    })

    it("subtracts days with a negative number", () => {
        expect(addDays("2026-03-02", -3)).toBe("2026-02-27")
    })
})

describe("addMonths", () => {
    it("keeps the day when the target month is long enough", () => {
        expect(addMonths("2026-01-15", 2)).toBe("2026-03-15")
    })

    it("clamps to the last day of a shorter month", () => {
        expect(addMonths("2027-01-31", 1)).toBe("2027-02-28")
    })

    it("handles leap years", () => {
        expect(addMonths("2028-01-31", 1)).toBe("2028-02-29")
    })

    it("rolls over the year", () => {
        expect(addMonths("2026-11-30", 3)).toBe("2027-02-28")
    })

    it("goes backwards with a negative number", () => {
        expect(addMonths("2026-03-31", -1)).toBe("2026-02-28")
    })
})

describe("daysSince", () => {
    it("is 0 for today", () => {
        expect(daysSince("2026-12-15")).toBe(0)
    })

    it("counts whole days back, including the 60-day reminder window", () => {
        expect(daysSince("2026-10-16")).toBe(60)
        expect(daysSince("2026-10-17")).toBe(59)
    })

    it("is negative for future dates", () => {
        expect(daysSince("2026-12-18")).toBe(-3)
    })

    it("stays correct across a daylight-saving change", () => {
        // NZ and Australian clocks change in this range; the count should not drift.
        expect(daysSince("2026-09-01")).toBe(105)
    })
})

describe("formatDate", () => {
    it("returns an empty string for an empty date", () => {
        expect(formatDate("")).toBe("")
    })

    it("includes the day and year", () => {
        const text = formatDate("2026-12-15")
        expect(text).toContain("15")
        expect(text).toContain("2026")
    })
})

describe("formatMoney", () => {
    it("always shows two decimal places", () => {
        expect(formatMoney(150)).toBe("$150.00")
        expect(formatMoney(0)).toBe("$0.00")
    })

    it("adds thousands separators", () => {
        expect(formatMoney(1234.5)).toBe("$1,234.50")
    })

    it("rounds to cents", () => {
        expect(formatMoney(19.999)).toBe("$20.00")
    })
})
