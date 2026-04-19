const dbmngr = require('../config/database')
const moment = require('moment');
const transactions = dbmngr.transactions

exports.getAllTransactions = async () => {
  let result = await new Promise((resolve, reject) => {
    transactions.find({}, (err, record) => {
      if (err) reject(err)
      resolve(record)
    })
  })
  return result
}

exports.getTransactionByRoom = async (room_id) => {
  let transaction = await new Promise((resolve, reject) => {
    transactions.find({ room_id: room_id, status: 'open' }, (err, record) => {
      if (err) reject(err)
      resolve(record)
    })
  })
  return transaction
}

exports.getTransactionsBySession = async (session_id) => {
  let result = await new Promise((resolve, reject) => {
    transactions.find({ session_id: session_id }).sort({ opened_at: 1 }).exec(function (err, record) {
      if (err) reject(err)
      resolve(record)
    });
  })
  return result
}

exports.deleteTransactionsByDate = async (startDate, endDate) => {
  let result = await new Promise((resolve, reject) => {
    transactions.remove({ opened_at: { $gte: startDate, $lte: endDate } }, { multi: true }, (err, record) => {
      if (err) reject(err)
      resolve(record)
    })
  })
  return result
}

exports.getTransactionsOfTheDay = async () => {
  let result = await new Promise((resolve, reject) => {
    transactions.find({ opened_at: { $gte: moment().startOf("day").toDate() } }).sort({ opened_at: 1 }).exec(function (err, record) {
      if (err) reject(err)
      resolve(record)
    });
  })
  return result
}

exports.deleteTransaction = async (id) => {
  let result = await new Promise((resolve, reject) => {
    transactions.remove({ _id: id }, (err, record) => {
      if (err) reject(err)
      resolve(record)
    })
  })
  return result
}

exports.getTransactionsOfTheWeek = async () => {
  let result = await new Promise((resolve, reject) => {
    transactions.find({ opened_at: { $gte: moment().startOf("month").toDate() } }, function (err, record) {
      if (err) reject(err)
      resolve(record)
    });
  })
  return result
}

exports.openTransaction = async (room, session_id) => {
  let result = await new Promise((resolve, reject) => {
    transactions.insert(
      {
        room_id: room._id,
        room_serial: room.serial,
        room_name: room.name,
        session_id: session_id,
        status: 'open',
        opened_at: new Date(),
        closed_at: null,
        total_time_cost: 0,
        total_products_cost: 0,
        total_price: 0
      },
      (err, record) => {
        if (err) reject(err)
        resolve(record)
      },
    )
  })
  return result
}
exports.closeTransaction = async (id, data) => {
  let result = await new Promise((resolve, reject) => {
    transactions.update(
      { _id: id },
      { $set: data },
      (err, record) => {
        if (err) reject(err)
        resolve(record)
      },
    )
  })
  return result
}
