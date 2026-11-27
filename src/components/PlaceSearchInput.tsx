import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { Crosshair, Loader2, MapPin, X } from 'lucide-react';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import { isQuotaError, type LatLngPoint } from '../utils/routeGeometry';

export interface SelectedLocation {
  label: string;
  address?: string;
  coords: LatLngPoint;
  source: 'gps' | 'places';
}

interface PlaceSearchInputProps {
  id: string;
  label: string;
  placeholder: string;
  value: SelectedLocation | null;
  onSelect: (loc: SelectedLocation | null) => void;
  showGpsButton?: boolean;
  onRequestGps?: () => void;
  gpsLoading?: boolean;
  markerBadge: 'A' | 'B';
}

export const PlaceSearchInput: React.FC<PlaceSearchInputProps> = ({
  id,
  label,
  placeholder,
  value,
  onSelect,
  showGpsButton = false,
  onRequestGps,
  gpsLoading = false,
  markerBadge,
}) => {
  const placesLib = useMapsLibrary('places');
  const [inputText, setInputText] = useState(value?.label ?? '');
  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [fetchingPlace, setFetchingPlace] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isFloated = isFocused || isHovered || isOpen || inputText.length > 0;

  // Sync external changes (e.g. GPS button or swap button)
  useEffect(() => {
    setInputText(value?.label ?? '');
  }, [value]);

  const shouldFetchSuggestions = isOpen && inputText.trim() !== (value?.label ?? '').trim();
  const { suggestions, isLoading, error, resetSession } = useAutocompleteSuggestions(
    inputText,
    shouldFetchSuggestions
  );

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (ev: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(ev.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectSuggestion = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      setFetchingPlace(true);
      try {
        const place = suggestion.placePrediction.toPlace();
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location'],
        });
        if (place.location) {
          const displayLabel =
            place.displayName ||
            suggestion.placePrediction.mainText?.text ||
            suggestion.placePrediction.text.text;
          onSelect({
            label: displayLabel,
            address: place.formattedAddress ?? undefined,
            coords: {
              lat: place.location.lat(),
              lng: place.location.lng(),
            },
            source: 'places',
          });
          setInputText(displayLabel);
          setIsOpen(false);
          setActiveIndex(-1);
        }
        resetSession();
      } catch (err: unknown) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      } finally {
        setFetchingPlace(false);
      }
    },
    [placesLib, onSelect, resetSession]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) {
      if (e.key === 'Escape') setIsOpen(false);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      void selectSuggestion(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleClear = () => {
    setInputText('');
    onSelect(null);
    resetSession();
    setIsOpen(false);
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative pt-5 ${isOpen ? 'z-50' : 'z-10'}`}
    >
      <label
        htmlFor={id}
        className={`absolute z-10 origin-left transition-all duration-200 ease-out select-none ${
          isFloated
            ? `top-0 left-0.5 translate-y-0 text-xs font-medium tracking-wide ${
                isFocused || isHovered ? 'text-sky-400' : 'text-slate-300'
              }`
            : 'top-[42px] left-10 -translate-y-1/2 text-sm font-normal text-slate-400 pointer-events-none'
        }`}
      >
        {label}
      </label>
      <div className="relative flex items-center">
        <span
          className={`absolute left-3 flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold pointer-events-none ${
            markerBadge === 'A'
              ? 'bg-sky-500 text-slate-950'
              : 'bg-slate-100 text-slate-950'
          }`}
        >
          {markerBadge}
        </span>

        <input
          id={id}
          type="text"
          value={inputText}
          onChange={(e) => {
            setInputText(e.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => {
            setIsFocused(true);
            setIsOpen(true);
          }}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          placeholder={isFloated ? placeholder : ''}
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={isOpen && suggestions.length > 0}
          className={`w-full h-11 rounded-lg border bg-slate-950 pl-10 text-sm text-slate-100 placeholder:text-slate-500 transition-colors focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 ${
            isHovered && !isFocused ? 'border-slate-500' : 'border-slate-700'
          } ${
            showGpsButton ? 'pr-20' : 'pr-10'
          }`}
        />

        <div className="absolute right-2 flex items-center gap-1">
          {(isLoading || fetchingPlace) && (
            <Loader2 className="h-4 w-4 animate-spin text-slate-400" aria-hidden="true" />
          )}

          {inputText.length > 0 && !fetchingPlace && (
            <button
              type="button"
              onClick={handleClear}
              aria-label={`Clear ${label}`}
              className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors focus-visible:outline-2 focus-visible:outline-sky-500"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {showGpsButton && onRequestGps && (
            <button
              type="button"
              onClick={onRequestGps}
              disabled={gpsLoading}
              title="Use current GPS location"
              aria-label="Use current GPS location"
              className="flex h-7 items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white disabled:opacity-60 transition-colors focus-visible:outline-2 focus-visible:outline-sky-500 whitespace-nowrap shrink-0"
            >
              {gpsLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
              ) : (
                <Crosshair className="h-3.5 w-3.5 text-sky-400" />
              )}
              <span className="hidden sm:inline">GPS</span>
            </button>
          )}
        </div>
      </div>

      {isOpen && (suggestions.length > 0 || error) && (
        <div className="absolute z-50 mt-1.5 w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900 shadow-2xl">
          {error ? (
            <div className="px-3 py-2.5 text-xs text-red-400">{error}</div>
          ) : (
            <ul role="listbox" className="max-h-60 overflow-y-auto divide-y divide-slate-800">
              {suggestions.map((suggestion, idx) => {
                const pred = suggestion.placePrediction;
                if (!pred) return null;
                const mainText = pred.mainText?.text ?? pred.text.text;
                const secondaryText = pred.secondaryText?.text;
                const isActive = idx === activeIndex;

                return (
                  <li key={pred.placeId || idx} role="option" aria-selected={isActive}>
                    <button
                      type="button"
                      onClick={() => void selectSuggestion(suggestion)}
                      className={`flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition-colors ${
                        isActive ? 'bg-sky-950/70' : 'hover:bg-slate-800/80'
                      }`}
                    >
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-slate-100">{mainText}</div>
                        {secondaryText && (
                          <div className="truncate text-xs text-slate-400">{secondaryText}</div>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
