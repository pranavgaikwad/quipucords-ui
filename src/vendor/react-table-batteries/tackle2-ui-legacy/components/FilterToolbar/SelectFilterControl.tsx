import * as React from 'react';
import {
  MenuToggle,
  MenuToggleElement,
  Select,
  SelectList,
  SelectOption,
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
  const [isOpen, setIsOpen] = React.useState(false);
  const toggleRef = React.useRef<MenuToggleElement>(null);

  const getDisplayValue = (option: OptionPropsWithKey) => option.label || option.value;

  const getOptionKeyFromDisplayValue = (displayValue: string) =>
    category.selectOptions.find(opt => getDisplayValue(opt) === displayValue)?.key;

  const getDisplayValueFromKey = (key: string) => {
    const opt = category.selectOptions.find(o => o.key === key);
    return opt ? getDisplayValue(opt) : '';
  };

  const onFilterSelect = (_event: React.MouseEvent<Element, MouseEvent> | undefined, value: string | number | undefined) => {
    const optionKey = category.selectOptions.find(opt => opt.value === value)?.key;
    setFilterValue(optionKey ? [optionKey] : null);
    setIsOpen(false);
  };

  const onFilterClear = (chip: string) => {
    const optionKey = getOptionKeyFromDisplayValue(chip);
    const newValue = filterValue ? filterValue.filter(val => val !== optionKey) : [];
    setFilterValue(newValue.length > 0 ? newValue : null);
  };

  const labels = filterValue ? filterValue.map(getDisplayValueFromKey).filter(Boolean) : [];

  const selectedDisplayValue = filterValue?.[0] ? getDisplayValueFromKey(filterValue[0]) : undefined;

  const toggle = (toggleRefCb: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={toggleRefCb}
      onClick={() => setIsOpen(!isOpen)}
      isExpanded={isOpen}
      isDisabled={isDisabled || category.selectOptions.length === 0}
      isFullWidth
    >
      {selectedDisplayValue || 'Any'}
    </MenuToggle>
  );

  return (
    <ToolbarFilter
      id={`${id}-filter-control-${category.key}`}
      labels={labels}
      deleteLabel={(_, chip) => onFilterClear(chip as string)}
      categoryName={category.title}
      showToolbarItem={showToolbarItem}
    >
      <Select
        aria-label={category.title}
        toggle={toggle}
        onSelect={onFilterSelect}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        selected={filterValue?.[0] ? category.selectOptions.find(o => o.key === filterValue[0])?.value : undefined}
        isScrollable={isScrollable}
      >
        <SelectList>
          {category.selectOptions.map(option => (
            <SelectOption
              key={option.key}
              value={option.value}
            >
              {getDisplayValue(option)}
            </SelectOption>
          ))}
        </SelectList>
      </Select>
    </ToolbarFilter>
  );
};
