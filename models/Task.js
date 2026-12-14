const mongoose = require('mongoose');

const VALID_STATUSES = ['pending', 'completed'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [1, 'Task title cannot be empty'],
      maxlength: [120, 'Task title cannot exceed 120 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Task description cannot exceed 500 characters'],
      default: ''
    },
    status: {
      type: String,
      enum: {
        values: VALID_STATUSES,
        message: 'Status must be either pending or completed'
      },
      default: 'pending'
    }
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        if (!ret.id && ret._id) {
          ret.id = ret._id.toString();
        }
        return ret;
      }
    },
    toObject: {
      virtuals: true
    }
  }
);

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
module.exports.VALID_STATUSES = VALID_STATUSES;
