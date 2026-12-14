import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { Job, JobItem, JobStatus } from "../types/job"
import {
    clashesWith, durationOf, endTime, formatDuration, isFinished, isOpen,
    itemsLabel, nextRepeatDate, reminderText, repeatLabel
} from "./jobs"

const item = (name: string, durationMins: number): JobItem => ({ serviceId: 1, name, price: 100, durationMins })

const job = (overrides: Partial<Job> = {}): Job => ({
    id: 1,
    customerId: 1,
    vehicleId: 1,
    items: [item("Full detail", 60)],
    date: "2026-12-20",
    time: "09:00",
    price: 100,
    status: "booked",
    notes: "",
    invoiceNumber: null,
    invoiceDate: "",
    repeat: null,
    nextJobId: null,
    ...overrides
})

beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 15, 10, 0, 0)) // 15 Dec 2026, local time
})

afterEach(() => {
    vi.useRealTimers()
})

describe("isOpen / isFinished", () => {
    const cases: [JobStatus, boolean, boolean][] = [
        ["booked", true, false],
        ["in-progress", true, false],
        ["done", false, true],
        ["paid", false, true]
    ]

    it.each(cases)("%s -> open: %s, finished: %s", (status, open, finished) => {
        expect(isOpen(job({ status }))).toBe(open)
        expect(isFinished(job({ status }))).toBe(finished)
    })
})

describe("itemsLabel", () => {
    it("says so when there are no services", () => {
        expect(itemsLabel([])).toBe("No services")
    })

    it("joins service names", () => {
        expect(itemsLabel([item("Wash", 30), item("Polish", 60)])).toBe("Wash, Polish")
    })
})

describe("durationOf", () => {
    it("adds up the service durations", () => {
        expect(durationOf([item("Wash", 30), item("Polish", 45)])).toBe(75)
    })

    it("defaults to 60 minutes when there are no services", () => {
        expect(durationOf([])).toBe(60)
    })
})

describe("endTime", () => {
    it("adds the duration to the start time", () => {
        expect(endTime({ time: "09:00", items: [item("Wash", 90)] })).toBe("10:30")
    })

    it("wraps past midnight", () => {
        expect(endTime({ time: "23:30", items: [item("Wash", 60)] })).toBe("00:30")
    })
})

describe("clashesWith", () => {
    const existing = job({ id: 1, time: "09:00", items: [item("Wash", 60)] }) // 09:00-10:00

    it("finds an overlapping job on the same day", () => {
        const proposed = { date: "2026-12-20", time: "09:30", items: [item("Wash", 60)] }
        expect(clashesWith(proposed, [existing])).toEqual([existing])
    })

    it("does not count back-to-back jobs as a clash", () => {
        const proposed = { date: "2026-12-20", time: "10:00", items: [item("Wash", 60)] }
        expect(clashesWith(proposed, [existing])).toEqual([])
    })

    it("ignores jobs on other days", () => {
        const proposed = { date: "2026-12-21", time: "09:00", items: [item("Wash", 60)] }
        expect(clashesWith(proposed, [existing])).toEqual([])
    })

    it("ignores finished jobs", () => {
        const proposed = { date: "2026-12-20", time: "09:00", items: [item("Wash", 60)] }
        expect(clashesWith(proposed, [{ ...existing, status: "done" }])).toEqual([])
    })

    it("does not clash a job with itself when editing", () => {
        const edited = { ...existing, time: "09:15" }
        expect(clashesWith(edited, [existing])).toEqual([])
    })
})

describe("formatDuration", () => {
    it("shows minutes under an hour", () => {
        expect(formatDuration(45)).toBe("45 min")
    })

    it("shows whole hours without decimals", () => {
        expect(formatDuration(120)).toBe("2 h")
    })

    it("shows part hours with one decimal", () => {
        expect(formatDuration(90)).toBe("1.5 h")
    })
})

describe("reminderText", () => {
    const base = { name: "Sam Taylor", vehicle: "Mazda 3", rego: "ABC123", daysSince: 60, business: "Apex Detailing" }

    it("fills in every placeholder", () => {
        const text = reminderText("Hi {first name}, your {vehicle} ({rego}) is due. Cheers, {business}", base)
        expect(text).toBe("Hi Sam, your Mazda 3 (ABC123) is due. Cheers, Apex Detailing")
    })

    it("replaces a placeholder every time it appears", () => {
        expect(reminderText("{name} / {name}", base)).toBe("Sam Taylor / Sam Taylor")
    })

    it("rounds days to months", () => {
        expect(reminderText("{months}", { ...base, daysSince: 60 })).toBe("2 months")
        expect(reminderText("{months}", { ...base, daysSince: 100 })).toBe("3 months")
    })

    it("says 'a few weeks' under 45 days", () => {
        expect(reminderText("{months}", { ...base, daysSince: 44 })).toBe("a few weeks")
    })

    it("says 'a while' when there is no previous service", () => {
        expect(reminderText("{months}", { ...base, daysSince: null })).toBe("a while")
    })
})

describe("repeatLabel", () => {
    it("handles a single interval", () => {
        expect(repeatLabel({ every: 1, unit: "week" })).toBe("Every week")
        expect(repeatLabel({ every: 1, unit: "month" })).toBe("Every month")
    })

    it("pluralises longer intervals", () => {
        expect(repeatLabel({ every: 2, unit: "week" })).toBe("Every 2 weeks")
        expect(repeatLabel({ every: 3, unit: "month" })).toBe("Every 3 months")
    })
})

describe("nextRepeatDate", () => {
    it("adds one interval to a job that is still upcoming", () => {
        expect(nextRepeatDate("2026-12-10", { every: 1, unit: "week" })).toBe("2026-12-17")
    })

    it("skips ahead so the next booking is never in the past", () => {
        // 1 Nov + 2-week steps: 15 Nov, 29 Nov, 13 Dec are all before today (15 Dec).
        expect(nextRepeatDate("2026-11-01", { every: 2, unit: "week" })).toBe("2026-12-27")
    })

    it("works with monthly repeats and short months", () => {
        expect(nextRepeatDate("2026-10-31", { every: 1, unit: "month" })).toBe("2026-12-31")
    })
})
