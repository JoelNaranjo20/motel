const dbmngr = require('../config/database');
const rooms = dbmngr.rooms

//Return all rooms
exports.getAllRooms = async () => {
    let result = await new Promise((resolve, reject) => {
        rooms.find({}).sort({ serial: 1 }).exec(
            function (err, record) {
                if (err) reject(err)
                resolve(record)
            }
        )
    });
    let sortedRooms = result.sort( (p1, p2) => (parseInt(p1.serial) < parseInt(p2.serial)) ? -1 : (parseInt(p1.serial) > parseInt(p2.serial)) ? 1 : 0);
    return sortedRooms
}

exports.setRoomStatusBySerial = async (serial, status) => {
    let result = await new Promise((resolve, reject) => {
        rooms.update({ serial: serial }, { $set: { status: status } }, {}, (err, record) => {
            if (err) reject(err);
            resolve(record);
        });
    });
    return result
}

exports.getRoomBySerial = async (serial) => {
    let result = await new Promise((resolve, reject) => {
        rooms.find({ serial: serial }, (err, record) => {
            if (err) reject(err);
            resolve(record);
        });
    });
    return result
}

exports.createRoom = async (data) => {
    let result = await new Promise((resolve, reject) => {
        rooms.insert({ ...data, status: 'available', createdAt: new Date(), updatedAt: new Date()}, (err, record) => {
            if (err) reject(err);
            resolve(record);
        });
    });
    return result
}

exports.deleteRoom = async (id) => {
    let result = await new Promise((resolve, reject) => {
        rooms.remove({ _id: id }, {}, (err, record) => {
            if (err) reject(err);
            resolve(record);
        });
    });
    return result
}

exports.setRoomStatus = async (id, status) => {
    console.log(status)
    let result = await new Promise((resolve, reject) => {
        rooms.update({ _id: id }, { $set: { status: status } }, {}, (err, record) => {
            if (err) reject(err);
            resolve(record);
        });
    });
    return result
}