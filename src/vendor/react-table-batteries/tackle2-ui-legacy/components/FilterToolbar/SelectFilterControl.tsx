import * as React from 'react';
import {
  Select,
  SelectList,
  SelectOption,
  MenuToggle,
  MenuToggleElement,
  ToolbarFilter
} from '@patternfly/react-core';
import { FilterControlProps } from './FilterControl';
import { SelectFilterCategory, OptionPropsWithKey } from './FilterToolbar';

export interface SelectFilterControlProps<TItem, TFilterCategoryKey extends string>
  extends FilterControlProps<TItem, TFilterCategoryKey> {
  category: SelectFilterCategory<TItem, TFilterCategoryKey>;
  isScrollable?: boolean;
}

export const SelectFilterControl = <TItem, TFilterCategoryKey extends string>({
  category,
  filterValue,
  setFilterValue,
  showToolbarItem,
  isDisabled = false,
  isScrollable = false,
  id
}: React.PropsWithChildren<SelectFilterControlProps<TItem, TFilterCategoryKey>>): JSX.Element | null => {
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = React.useState(false);

  const getOptionKeyFromOptionValue = (optionValue: string) =>
    category.selectOptions.find(optionProps => optionProps.value === optionValue)?.key;

  const getChipFromOptionKey = (optionKey: string) => {
    const option = category.selectOptions.find(o => o.key === optionKey);
    return option?.label || option?.value || optionKey;
  };

  const getOptionKeyFromChip = (chip: string) =>
    category.selectOptions.find(
      optionProps => (optionProps.label || optionProps.value) === chip
    )?.key;

  const onFilterSelect = (_event: React.MouseEvent | undefined, value: string | number | undefined) => {
    const strValue = String(value);
    const optionKey = getOptionKeyFromOptionValue(strValue);
    setFilterValue(optionKey ? [optionKey] : null);
    setIsFilterDropdownOpen(false);
  };

  const onFilterClear = (chip: string) => {
    const optionKey = getOptionKeyFromChip(chip);
    const newValue = filterValue ? filterValue.filter(val => val !== optionKey) : [];
    setFilterValue(newValue.length > 0 ? newValue : null);
  };

  const chips = filterValue ? filterValue.map(getChipFromOptionKey) : [];

  const selectedValues = filterValue
    ? filterValue
        .map(key => category.selectOptions.find(o => o.key === key)?.value)
        .filter(Boolean) as string[]
    : [];

  const toggle = (toggleRef: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={toggleRef}
      id={`${id}-${category.key}-filter-value-select`}
      aria-label={category.title}
      onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
      isDisabled={isDisabled || category.selectOptions.length === 0}
      isExpanded={isFilterDropdownOpen}
    >
      {selectedValues.length > 0
        ? (category.selectOptions.find(o => o.value === selectedValues[0])?.label || selectedValues[0])
        : 'Any'}
    </MenuToggle>
  );

  return (
    <ToolbarFilter
      id={`${id}-filter-control-${category.key}`}
      labels={chips}
      deleteLabel={(_, chip) => onFilterClear(chip as string)}
      categoryName={category.title}
      showToolbarItem={showToolbarItem}
    >
      <Select
        aria-label={category.title}
        toggle={toggle}
        onOpenChange={setIsFilterDropdownOpen}
        onSelect={onFilterSelect}
        isOpen={isFilterDropdownOpen}
        style={isScrollable ? { maxHeight: '60vh', overflowY: 'auto' } : undefined}
      >
        <SelectList>
          {category.selectOptions.map((optionProps: OptionPropsWithKey) => (
            <SelectOption
              key={optionProps.key}
              value={optionProps.value}
              isSelected={selectedValues.includes(optionProps.value)}
              isDisabled={optionProps.isDisabled}
            >
              {optionProps.label || optionProps.value}
            </SelectOption>
          ))}
        </SelectList>
      </Select>
    </ToolbarFilter>
  );
};
