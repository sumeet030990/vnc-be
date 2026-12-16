import { Request, Response } from 'express'
import { sendSuccess } from '../../lib/apiResponse'
import { today } from '../../lib/financialYear'
import { DateRange, profitOf, profitPeriods } from '../../lib/profit'
import * as billItemsService from '../services/billItemsService'
import * as billService from '../services/billService'
import * as itemService from '../services/itemService'
import * as roleService from '../services/roleService'
import * as userService from '../services/userService'

async function getProfit(range: DateRange) {
  const [buyerCommission, sellerCommission] = await Promise.all([
    billService.getBuyerCommission(range),
    billItemsService.getSellerCommission(range),
  ])
  return profitOf(buyerCommission, sellerCommission)
}

// Totals for the dashboard cards.
export async function getStats(_req: Request, res: Response) {
  const periods = profitPeriods(today())
  const [
    users,
    roles,
    items,
    todayProfit,
    weeklyProfit,
    monthlyProfit,
    yearlyProfit,
  ] = await Promise.all([
    userService.countUsers(),
    roleService.countRoles(),
    itemService.countItems(),
    getProfit(periods.today),
    getProfit(periods.week),
    getProfit(periods.month),
    getProfit(periods.year),
  ])
  sendSuccess(res, {
    users,
    roles,
    items,
    todayProfit,
    weeklyProfit,
    monthlyProfit,
    yearlyProfit,
  })
}
