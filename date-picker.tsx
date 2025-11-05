"use client";

import * as React from "react";
import { format, isAfter, isBefore, isSameDay, parse } from "date-fns";
import { CalendarIcon, X } from "lucide-react";

import { cn } from "../../lib/utils";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { Input } from "./input";

export interface QuickSelectOption {
  label: string;
  value: string;
  getDate: () => Date;
}

interface DatePickerProps {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  quickSelectOptions?: QuickSelectOption[];
  placeholder?: string | React.ReactNode;
  minDate?: Date;
  maxDate?: Date;
  isIndefinite?: boolean;
  disabled?: boolean;
  className?: string;
}

const isDateDisabled = (
  date: Date,
  minDate?: Date,
  maxDate?: Date,
): boolean => {
  const isBeforeMinDate = minDate ? isBefore(date, minDate) : false;
  const isAfterMaxDate = maxDate ? isAfter(date, maxDate) : false;
  return isBeforeMinDate || isAfterMaxDate;
};

export const DatePicker = React.forwardRef<
  React.ElementRef<typeof Button>,
  DatePickerProps
>(
  (
    {
      value,
      onChange,
      quickSelectOptions,
      placeholder = "Pick a date",
      minDate,
      maxDate,
      isIndefinite,
      disabled,
      className,
    },
    ref,
  ) => {
    const [date, setDate] = React.useState<Date | undefined>(value);
    const [month, setMonth] = React.useState<Date>(value || new Date());
    const [inputValue, setInputValue] = React.useState<string | undefined>(
      value ? format(value, "yyyy-MM-dd") : "",
    );
    const [selectedOption, setSelectedOption] = React.useState<
      string | undefined
    >();
    const parsedMinDate = React.useMemo(() => {
      return minDate && !isNaN(minDate.getTime())
        ? parse(format(minDate, "yyyy-MM-dd"), "yyyy-MM-dd", new Date())
        : undefined;
    }, [minDate]);

    const prevIsIndefinite = React.useRef<boolean | undefined>(undefined);

    React.useEffect(() => {
      // Only clear the date when isIndefinite changes from false to true
      // Don't clear on initial mount to preserve existing values
      if (isIndefinite && prevIsIndefinite.current === false) {
        clearDate();
      }
      prevIsIndefinite.current = isIndefinite;
    }, [isIndefinite]);

    React.useEffect(() => {
      setDate(value);
      setInputValue(value ? format(value, "yyyy-MM-dd") : "");
      findMatchingOption(value);
      setMonth(value || new Date());
    }, [value]);

    const findMatchingOption = React.useCallback(
      (selectedDate: Date | undefined) => {
        if (!selectedDate) {
          setSelectedOption(undefined);
          return;
        }
        const matchingOption = quickSelectOptions?.find((option) =>
          isSameDay(option.getDate(), selectedDate),
        );
        setSelectedOption(matchingOption?.value);
      },
      [quickSelectOptions],
    );

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      setInputValue(newValue);

      if (newValue && /^\d{4}-\d{2}-\d{2}$/.test(newValue)) {
        try {
          const parsedDate = parse(newValue, "yyyy-MM-dd", new Date());
          if (!isNaN(parsedDate.getTime())) {
            onChange?.(parsedDate);
          }
        } catch (error) {
          // Invalid date format, just update the input value
        }
      }
    };

    const handleSelectChange = (value: string) => {
      setSelectedOption(value);
      const option = quickSelectOptions?.find((opt) => opt.value === value);
      if (option) {
        const newDate = option.getDate();
        onChange?.(newDate);
      }
    };

    const handleCalendarChange = (newDate: Date | undefined) => {
      if (newDate) {
        onChange?.(newDate);
      }
    };

    const clearDate = () => {
      onChange?.(undefined);
    };

    return (
      <Popover>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            variant={"outline"}
            className={cn(
              "justify-start text-left font-normal gap-2",
              !date && "text-muted-foreground",
              className,
            )}
            disabled={isIndefinite || disabled}
          >
            <CalendarIcon className="size-4 min-w-4" />
            {date ? (
              <span className="truncate">{format(date, "MMM dd, yyyy")}</span>
            ) : (
              <span className="truncate">
                {isIndefinite ? "Indefinitely" : placeholder}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="flex w-auto flex-col space-y-2 p-2 z-50"
        >
          <div className="flex space-x-2">
            <div className="flex-grow relative">
              <Input
                type="date"
                value={inputValue}
                onChange={handleInputChange}
                className="[&::-webkit-calendar-picker-indicator]:hidden w-full"
              />
              {inputValue && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full"
                  onClick={clearDate}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            {quickSelectOptions && quickSelectOptions.length > 0 && (
              <Select value={selectedOption} onValueChange={handleSelectChange}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Quick select" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {quickSelectOptions.map((option) => {
                    const isDisabled = isDateDisabled(
                      option.getDate(),
                      parsedMinDate,
                      maxDate,
                    );

                    return (
                      <SelectItem
                        key={option.value}
                        value={option.value}
                        disabled={isDisabled}
                      >
                        {option.label}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            )}
          </div>
          <div className="rounded-md border">
            <Calendar
              mode="single"
              selected={date}
              onSelect={handleCalendarChange}
              disabled={(date) => isDateDisabled(date, parsedMinDate, maxDate)}
              month={month}
              onMonthChange={setMonth}
            />
          </div>
        </PopoverContent>
      </Popover>
    );
  },
);

DatePicker.displayName = "DatePicker";
