const dbmngr = require('../config/database');
const products = dbmngr.products;

exports.getProducts = async () => {
  let result = await new Promise((resolve, reject) => {
    products.find({ deleted: { $ne: true } }, (err, records) => {
      if (err) reject(err)
      resolve(records)
    },
    )
  })
  return result
}

exports.createProduct = async (data) => {
  let result = await new Promise((resolve, reject) => {
    products.insert(data, (err, record) => {
      if (err) reject(err)
      resolve(record)
    },
    )
  })
  return result
}

//Create function to update product
exports.updateProduct = async (id, data) => {
  let result = await new Promise((resolve, reject) => {
    products.update({ _id: id }, { $set: data },
      (err, record) => {
        if (err) reject(err)
        resolve(record)
      },
    )
  })
  return result
}

exports.hideProduct = async (id) => {
  let result = await new Promise((resolve, reject) => {
    products.update({ _id: id }, { $set: { deleted: true } },
      (err, record) => {
        if (err) reject(err)
        resolve(record)
      },
    )
  })
  return result
}

