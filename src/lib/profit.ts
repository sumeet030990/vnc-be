import { financialYearOf } from './financialYear'
import { round2 } from './round'

export type DateRange = { from: Date; to: Date }

// The four periods on the dashboard. Each one runs up to and including `today`,
// a date-only value (UTC midnight) like the `bill_date` column.
export function profitPeriods(today: Date) {
  const year = today.getUTCFullYear()
  const month = today.getUTCMonth()
  // Weeks start on Monday. getUTCDay() is 0 for Sunday.
  const daysSinceMonday = (today.getUTCDay() + 6) % 7
  const monday = new Date(
    Date.UTC(year, month, today.getUTCDate() - daysSinceMonday),
  )
  return {
    today: { from: today, to: today },
    week: { from: monday, to: today },
    month: { from: new Date(Date.UTC(year, month, 1)), to: today },
    // Financial year (from 1 April), same as the reports.
    year: { from: financialYearOf(today).from, to: today },
  }
}

// Profit is the commission earned from both sides of a deal.
export const profitOf = (buyerCommission: number, sellerCommission: number) =>
  round2(buyerCommission + sellerCommission)
