import {endpoint,parse} from '../server/http.js'
import {submitSurvey} from '../server/orders.js'

export const POST = endpoint(async request => submitSurvey(parse(await request.text())))
