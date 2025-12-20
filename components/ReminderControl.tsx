
import React from 'react';
import { Clock, Coffee, Utensils, Newspaper, Dumbbell, X, Edit2, Plus, Trash2, Bell, CheckSquare, ListPlus } from 'lucide-react';
import { Reminder, ReminderType } from '../types';

interface ReminderControlProps {
  reminders: Reminder[];
  onToggle: (id: string) => void;
  onTimeChange: (id: string, newTime: string) => void;
  onLabelChange: (id: string, newLabel: string) => void;
  onAdd: (type?: ReminderType) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

/**
 * 提醒管理组件：渲染用户的所有定时任务列表
 */
const ReminderControl: React.FC<ReminderControlProps> = ({ 
  reminders, 
  onToggle, 
  onTimeChange, 
  onLabelChange, 
  onAdd, 
  onDelete, 
  onClose 
}) => {
  
  // 根据任务类型分配图标
  const getIcon = (type: ReminderType) => {
    switch (type) {
      case ReminderType.WAKE_UP: return <Clock className="text-orange-500" />;
      case ReminderType.NEWS: return <Newspaper className="text-blue-500" />;
      case ReminderType.BREAK: return <Coffee className="text-orange-900" />;
      case ReminderType.LUNCH: return <Utensils className="text-green-500" />;
      case ReminderType.EXERCISE: return <Dumbbell className="text-purple-500" />;
      case ReminderType.TODO: return <CheckSquare className="text-indigo-500" />;
      default: return <Bell className="text-pink-500" />;
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* 顶部标题栏 */}
      <div className="flex justify-between items-center p-6 bg-white border-b border-gray-100 shadow-sm z-10">
        <div className="flex flex-col">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <span>⏰</span> 
            <span>我的日程</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">管理提醒和待办事项</p>
        </div>
        <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
          <X size={20} className="text-gray-600" />
        </button>
      </div>
      
      {/* 提醒列表滚动区 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {reminders.map((reminder) => (
          <div key={reminder.id} className={`bg-white flex items-center justify-between p-4 rounded-2xl shadow-sm border border-orange-100 transition-all hover:shadow-md ${!reminder.enabled ? 'opacity-60' : ''}`}>
            <div className="flex items-center gap-4 flex-1 overflow-hidden">
              <div className="p-3 bg-orange-50 rounded-xl flex-shrink-0">
                {getIcon(reminder.type)}
              </div>
              
              <div className="flex flex-col flex-1 mr-2 overflow-hidden">
                <div className="relative group w-full">
                   <input
                    type="text"
                    value={reminder.label}
                    onChange={(e) => onLabelChange(reminder.id, e.target.value)}
                    className="w-full font-bold text-gray-800 bg-transparent border-b border-transparent focus:border-orange-400 focus:outline-none transition-colors py-1 text-lg truncate"
                    placeholder="做什么？"
                  />
                  <Edit2 size={12} className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                
                {reminder.type !== ReminderType.TODO ? (
                  <input
                    type="time"
                    value={reminder.time || ""}
                    onChange={(e) => onTimeChange(reminder.id, e.target.value)}
                    className="text-gray-500 bg-transparent focus:outline-none cursor-pointer font-medium mt-1 hover:text-orange-500"
                  />
                ) : (
                  <span className="text-xs font-semibold text-indigo-400 mt-1 uppercase tracking-wider">待办事项</span>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={() => onDelete(reminder.id)}
                className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
              >
                <Trash2 size={18} />
              </button>

              <button
                onClick={() => onToggle(reminder.id)}
                className={`w-12 h-7 rounded-full transition-colors relative flex items-center ${reminder.enabled ? 'bg-green-500' : 'bg-gray-200'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform absolute ${reminder.enabled ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
        ))}
        
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={() => onAdd(ReminderType.OTHER)}
            className="py-4 bg-white border-2 border-dashed border-orange-200 text-orange-500 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-orange-50 hover:border-orange-300 transition-all text-sm"
          >
            <Plus size={20} />
            <span>添加提醒</span>
          </button>
          <button 
            onClick={() => onAdd(ReminderType.TODO)}
            className="py-4 bg-white border-2 border-dashed border-indigo-200 text-indigo-500 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-50 hover:border-indigo-300 transition-all text-sm"
          >
            <ListPlus size={20} />
            <span>添加待办</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReminderControl;
