const dbmngr = require('../config/database');
const configuration = dbmngr.business;

exports.setBusinessConfiguration = async (data) => {
    //Eliminar el documento actual
    await new Promise((resolve, reject) => {
        configuration.remove({}, { multi: true }, (err, numRemoved) => {
            if (err) {
                reject(err);
            } else {
                resolve(numRemoved);
            }
        });
    });
    //Insertar el nuevo documento
    let result = await new Promise((resolve, reject) => {
        configuration.insert(data, (err, newDoc) => {
            if (err) {
                reject(err);
            } else {
                resolve(newDoc);
            }
        });
    });
    return result;
}

exports.getBusinessConfiguration = async () => {
    let result = await new Promise((resolve, reject) => {
        configuration.find({}, (err, docs) => {
            if (err) {
                reject(err);
            } else {
                resolve(docs);
            }
        });
    });
    return result.length > 0 ? result[0] : {};
}