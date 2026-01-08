const dbmngr = require('../config/database');
const configuration = dbmngr.configuration;

exports.setConfiguration = async (data) => {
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

exports.updateConfiguration = async (id, data) => {
    let result = await new Promise((resolve, reject) => {
        configuration.update({ _id: id }, {$set: data}, (err, record) => {
            if (err) {
                reject(err);
            } else {
                resolve(record);
            }
        }); 
    });
    return result;
}

exports.getConfigurationById = async (id) => {
    let result = await new Promise((resolve, reject) => {
        configuration.find({ _id: id }, (err, docs) => {
            if (err) {
                reject(err);
            } else {
                resolve(docs);
            }
        });
    });
    return result;
}

exports.deleteConfiguration = async (id) => {
    let result = await new Promise((resolve, reject) => {
        configuration.remove({ _id: id }, (err, record) => {
            if (err) {
                reject(err);
            } else {
                resolve(record);
            }
        });
    });
    return result;
}

exports.getConfiguration = () => {
    return new Promise((resolve, reject) => {
        configuration.find({}, (err, docs) => {
            if (err) {
                reject(err);
            } else {
                resolve(docs);
            }
        });
    });
}