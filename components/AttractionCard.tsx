'use client';

import { useState } from 'react';
import { Attraction } from '@/types';
import { formatMinutes } from '@/lib/utils';
import { MapPin, Clock, Star, GripVertical, Plus, Minus, X } from 'lucide-react';
import { Draggable } from '@hello-pangea/dnd';

interface AttractionCardProps {
  attraction: Attraction;
  index?: number;
  draggable?: boolean;
  showActions?: boolean;
  isSelected?: boolean;
  onSelect?: () => void;
  onRemove?: () => void;
  compact?: boolean;
  showDetails?: boolean;
}

export default function AttractionCard({
  attraction,
  index = 0,
  draggable = false,
  showActions = false,
  isSelected = false,
  onSelect,
  onRemove,
  compact = false,
  showDetails = false,
}: AttractionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const cardContent = (
    <div
      className={`bg-white rounded-lg shadow-sm border transition-all duration-200 ${
        isSelected
          ? 'border-primary-500 ring-2 ring-primary-200'
          : 'border-gray-200 hover:border-primary-300'
      } ${showActions ? 'cursor-pointer' : ''}`}
      onClick={() => showDetails ? setIsExpanded(!isExpanded) : onSelect?.()}
    >
      <div className={`flex ${compact ? 'p-3' : 'p-4'}`}>
        {draggable && (
          <div className="flex items-center mr-3 text-gray-400 cursor-grab active:cursor-grabbing">
            <GripVertical className="h-5 w-5" />
          </div>
        )}
        
        <div className={`flex-shrink-0 ${compact ? 'w-16 h-16' : 'w-24 h-24'}`}>
          <img
            src={attraction.imageUrl}
            alt={attraction.name}
            className="w-full h-full object-cover rounded-lg"
          />
        </div>
        
        <div className="flex-1 ml-4 min-w-0">
          <div className="flex items-start justify-between">
            <h3 className={`font-semibold text-gray-900 ${compact ? 'text-sm' : 'text-lg'}`}>
              {attraction.name}
            </h3>
            <div className="flex items-center ml-2">
              <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
              <span className="ml-1 text-sm text-gray-600">{attraction.rating}</span>
            </div>
          </div>
          
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary-50 text-primary-700">
              {attraction.category}
            </span>
            <span className="inline-flex items-center text-xs text-gray-500">
              <Clock className="h-3 w-3 mr-1" />
              {formatMinutes(attraction.estimatedVisitTime)}
            </span>
          </div>
          
          {!compact && (
            <div className="mt-2 flex items-center text-sm text-gray-500">
              <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
              <span className="truncate">{attraction.address}</span>
            </div>
          )}
        </div>
        
        {showActions && onRemove && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="ml-2 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      
      {isExpanded && (
        <div className="px-4 pb-4 pt-2 border-t border-gray-100">
          <div className="space-y-3">
            <p className="text-sm text-gray-600 leading-relaxed">
              {attraction.description}
            </p>
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center text-gray-600">
                <Clock className="h-4 w-4 mr-1.5 text-gray-400" />
                <span>开放时间: {attraction.openingHours}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <MapPin className="h-4 w-4 mr-1.5 text-gray-400" />
                <span>地址: {attraction.address}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (draggable) {
    return (
      <Draggable draggableId={attraction.id} index={index}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            className={`${snapshot.isDragging ? 'opacity-50' : ''}`}
          >
            <div {...provided.dragHandleProps}>{cardContent}</div>
          </div>
        )}
      </Draggable>
    );
  }

  return cardContent;
}
