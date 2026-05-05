'use client';

import { useState } from 'react';
import { DailyItinerary, ItineraryItem, Attraction } from '@/types';
import { formatDate, formatDateShort } from '@/lib/utils';
import { Droppable, DroppableProvided } from '@hello-pangea/dnd';
import {
  Calendar,
  Hotel,
  Bus,
  Edit3,
  Check,
  X,
  Trash2,
  Sparkles,
  GripVertical,
} from 'lucide-react';

interface ItineraryDayProps {
  day: DailyItinerary;
  dayIndex: number;
  itineraryId: string;
  onRemoveItem: (itemId: string) => void;
  onUpdateNotes: (options: {
    itemId?: string;
    notes?: string;
    accommodation?: string;
    transportation?: string;
  }) => void;
  onOptimize: () => void;
  isOptimizing: boolean;
}

export default function ItineraryDay({
  day,
  dayIndex,
  itineraryId,
  onRemoveItem,
  onUpdateNotes,
  onOptimize,
  isOptimizing,
}: ItineraryDayProps) {
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [editingAccommodation, setEditingAccommodation] = useState(false);
  const [editingTransportation, setEditingTransportation] = useState(false);
  const [accommodationText, setAccommodationText] = useState(day.accommodation || '');
  const [transportationText, setTransportationText] = useState(day.transportation || '');

  const handleStartEditNotes = (item: ItineraryItem) => {
    setEditingNotesId(item.id);
    setNoteText(item.notes || '');
  };

  const handleSaveNotes = (itemId: string) => {
    onUpdateNotes({ itemId, notes: noteText });
    setEditingNotesId(null);
  };

  const handleSaveAccommodation = () => {
    onUpdateNotes({ accommodation: accommodationText });
    setEditingAccommodation(false);
  };

  const handleSaveTransportation = () => {
    onUpdateNotes({ transportation: transportationText });
    setEditingTransportation(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-white/20 rounded-lg">
              <Calendar className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-white font-semibold text-lg">
                第 {dayIndex + 1} 天
              </h3>
              <p className="text-primary-100 text-sm">
                {formatDate(day.date)}
              </p>
            </div>
          </div>
          
          {day.items.length >= 2 && (
            <button
              onClick={onOptimize}
              disabled={isOptimizing}
              className="inline-flex items-center space-x-1 px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isOptimizing ? '优化中...' : '优化路线'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
          <Hotel className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            {editingAccommodation ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={accommodationText}
                  onChange={(e) => setAccommodationText(e.target.value)}
                  placeholder="输入住宿信息..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  autoFocus
                />
                <div className="flex space-x-2">
                  <button
                    onClick={handleSaveAccommodation}
                    className="inline-flex items-center px-3 py-1 bg-primary-600 text-white text-sm rounded hover:bg-primary-700"
                  >
                    <Check className="h-4 w-4 mr-1" />
                    保存
                  </button>
                  <button
                    onClick={() => setEditingAccommodation(false)}
                    className="inline-flex items-center px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded hover:bg-gray-300"
                  >
                    <X className="h-4 w-4 mr-1" />
                    取消
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className={`text-sm ${day.accommodation ? 'text-gray-700' : 'text-gray-400'}`}>
                  {day.accommodation || '点击添加住宿信息'}
                </span>
                <button
                  onClick={() => setEditingAccommodation(true)}
                  className="p-1 text-gray-400 hover:text-gray-600"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
          <Bus className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            {editingTransportation ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={transportationText}
                  onChange={(e) => setTransportationText(e.target.value)}
                  placeholder="输入交通信息..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  autoFocus
                />
                <div className="flex space-x-2">
                  <button
                    onClick={handleSaveTransportation}
                    className="inline-flex items-center px-3 py-1 bg-primary-600 text-white text-sm rounded hover:bg-primary-700"
                  >
                    <Check className="h-4 w-4 mr-1" />
                    保存
                  </button>
                  <button
                    onClick={() => setEditingTransportation(false)}
                    className="inline-flex items-center px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded hover:bg-gray-300"
                  >
                    <X className="h-4 w-4 mr-1" />
                    取消
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className={`text-sm ${day.transportation ? 'text-gray-700' : 'text-gray-400'}`}>
                  {day.transportation || '点击添加交通信息'}
                </span>
                <button
                  onClick={() => setEditingTransportation(true)}
                  className="p-1 text-gray-400 hover:text-gray-600"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        <Droppable droppableId={`day-${dayIndex}`}>
          {(provided: DroppableProvided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="space-y-3 min-h-[100px]"
            >
              {day.items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 border-2 border-dashed border-gray-200 rounded-lg">
                  <p className="text-gray-400 text-sm">拖拽景点到这里</p>
                </div>
              ) : (
                day.items.map((item, index) => (
                  <div
                    key={item.id}
                    className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden"
                  >
                    <div className="flex items-start p-3">
                      <div className="flex items-center mr-2 text-gray-400 cursor-grab active:cursor-grabbing">
                        <GripVertical className="h-5 w-5" />
                      </div>
                      
                      <div className="flex-shrink-0 w-16 h-16">
                        <img
                          src={item.attraction.imageUrl}
                          alt={item.attraction.name}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </div>
                      
                      <div className="flex-1 ml-3 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-gray-900 text-sm">
                            {item.attraction.name}
                          </h4>
                          <button
                            onClick={() => onRemoveItem(item.id)}
                            className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {item.attraction.category} · {item.attraction.openingHours}
                        </p>
                      </div>
                    </div>
                    
                    <div className="border-t border-gray-100 px-3 py-2">
                      {editingNotesId === item.id ? (
                        <div className="space-y-2">
                          <textarea
                            value={noteText}
                            onChange={(e) => setNoteText(e.target.value)}
                            placeholder="添加备注..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                            rows={2}
                            autoFocus
                          />
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleSaveNotes(item.id)}
                              className="inline-flex items-center px-3 py-1 bg-primary-600 text-white text-xs rounded hover:bg-primary-700"
                            >
                              <Check className="h-3 w-3 mr-1" />
                              保存
                            </button>
                            <button
                              onClick={() => setEditingNotesId(null)}
                              className="inline-flex items-center px-3 py-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300"
                            >
                              <X className="h-3 w-3 mr-1" />
                              取消
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          onClick={() => handleStartEditNotes(item)}
                          className={`flex items-center text-sm cursor-pointer ${
                            item.notes ? 'text-gray-700' : 'text-gray-400'
                          }`}
                        >
                          <Edit3 className="h-3 w-3 mr-1.5" />
                          <span>{item.notes || '点击添加备注'}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </div>
    </div>
  );
}
