const dbmngr = require('../config/database');
const turns = dbmngr.turns

exports.createTurn = async (data) => {
  let result = await new Promise((resolve, reject) => {
    turns.insert(
      {
        session_id: data.session_id,
        operator_name: data.operator_name,
        transaction_count: data.transaction_count,
        closed_at: new Date(),
        total_time_cost: data.total_time_cost,
        total_products_cost: data.total_products_cost,
        total_price: data.total_price
      },
      (err, record) => {
        if (err) reject(err)
        resolve(record)
      },
    )
  })
  return result
}

exports.getTurnBySessionId = async (session_id) => {
  let result = await new Promise((resolve, reject) => {
    turns.find({ session_id: session_id }).sort({ closed_at: 1 }).exec((err, record) => {
      if (err) reject(err)
      resolve(record)
    })
  })
  return result
}

exports.deleteTurnsByDate = async (startDate, endDate) => {
  let result = await new Promise((resolve, reject) => {
    turns.remove({ closed_at: { $gte: startDate, $lte: endDate } }, { multi: true }, (err, record) => {
      if (err) reject(err)
      resolve(record)
    })
  })
  return result
}