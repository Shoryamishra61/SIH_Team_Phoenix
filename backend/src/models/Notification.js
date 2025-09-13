/**
 * Mock Notification model for testing
 */

class Notification {
  constructor(data) {
    this.userId = data.userId;
    this.type = data.type;
    this.content = data.content;
    this.read = data.read || false;
    this.createdAt = data.createdAt || new Date();
  }

  static async create(data) {
    return new Notification(data);
  }

  static async findById(id) {
    return null;
  }

  static async find(query) {
    return [];
  }

  static async findOne(query) {
    return null;
  }

  static async updateOne(query, update) {
    return { acknowledged: true, modifiedCount: 1 };
  }

  static async deleteOne(query) {
    return { acknowledged: true, deletedCount: 1 };
  }
}

module.exports = Notification;