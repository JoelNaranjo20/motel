const dbmngr = require('../config/database');
const sessions = dbmngr.sessions
const { startOfDay, addDays } = require('date-fns');

exports.openSession = async (data) => {
  let sessionsOpen = await new Promise((resolve, reject) => {
    sessions.find({ status: 'open' }, (err, record) => {
      if (err) reject(err)
      resolve(record)
    })
  })
  if (sessionsOpen.length > 0) return Promise.reject('Ya hay una sesión abierta!!')

  let result = await new Promise((resolve, reject) => {
    sessions.insert(
      {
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

exports.getSessionsOfTheMonth = async () => {
  let result = await new Promise((resolve, reject) => {
    sessions.find({ opened_at: { $gte: startOfDay(addDays(new Date(), -30)) } }).sort({ opened_at: -1 }).exec(function (err, record) {
      if (err) reject(err)
      resolve(record)
    });
  })
  return result
}

exports.getSessionsOfYear = async () => {
  const startOfYear = new Date(new Date().getFullYear(), 0, 1)
  let result = await new Promise((resolve, reject) => {
    sessions.find({ opened_at: { $gte: startOfYear } }).sort({ opened_at: 1 }).exec(function (err, record) {
      if (err) reject(err)
      resolve(record)
    });
  })
  return result
}

exports.getSessionByRange = async (start, end) => {
  let result = await new Promise((resolve, reject) => {
    sessions.find({ opened_at: { $gte: start, $lte: end } }).sort({ opened_at: 1 }).exec(function (err, record) {
      if (err) reject(err)
      resolve(record)
    });
  })
  return result
}

exports.getSessionStatus = async () => {
  let result = await new Promise((resolve, reject) => {
    sessions.find({ status: 'open' }, (err, record) => {
      if (err) reject(err)
      resolve(record)
    })
  })
  return result
}

exports.getSessionById = async (id) => {
  let result = await new Promise((resolve, reject) => {
    sessions.find({ _id: id }, (err, record) => {
      if (err) reject(err)
      resolve(record)
    })
  })
  return result
}

exports.deleteSessionsByDate = async (startDate, endDate) => {
  let result = await new Promise((resolve, reject) => {
    sessions.remove({ opened_at: { $gte: startDate, $lte: endDate } }, { multi: true }, (err, record) => {
      if (err) reject(err)
      resolve(record)
    })
  })
  return result
}

exports.closeSession = async (data) => {
  let result = await new Promise((resolve, reject) => {
    sessions.update(
      { status: 'open' },
      { $set: data },
      (err, record) => {
        if (err) reject(err)
        resolve(record)
      },
    )
  })
  return result
}
