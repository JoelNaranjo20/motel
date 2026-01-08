const dbmngr = require('../config/database');
const sales = dbmngr.sales

//Return all rooms
exports.createSale = async (data) => {
    let result = await new Promise((resolve, reject) => {
        sales.insert(data, (err, record) => {
            if (err) reject(err)
            resolve(record)
          },
        )
      })
      return result
}