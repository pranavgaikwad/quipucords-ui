import * as React from 'react';
import {
  Select,
  SelectList,
  SelectOption,
  MenuToggle,
  MenuToggleElement,
  ToolbarFilter,
  TextInputGroup,
  TextInputGroupMain,
  TextInputGroupUtilities,
  Button
} from '@patternfly/react-core';
import TimesIcon from '@patternfly/react-icons/dist/esm/icons/times-icon';
import { FilterControlProps } from './FilterControl';
import { MultiselectFilterCategory, OptionPropsWithKey } from './FilterToolbar';

export interface MultiselectFilterControlProps<TItem, TFilterCategoryKey extends string>
  extends FilterControlProps<TItem, TFilterCategoryKey> {
  category: MultiselectFilterCategory<TItem, TFilterCategoryKey>;
  isScrollable?: boolean;
}

export const MultiselectFilterControl = <TItem, TFilterCategoryKey extends string>({
  category,
  filterValue,
  setFilterValue,
  showToolbarItem,
  isDisabled = false,
  isScrollable = false,
  id
}: React.PropsWithChildren<MultiselectFilterControlProps<TItem, TFilterCategoryKey>>): JSX.Element | null => {
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState('');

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
    if (optionKey && filterValue?.includes(optionKey)) {
      const updatedValues = filterValue.filter((item: string) => item !== optionKey);
      setFilterValue(updatedValues.length > 0 ? updatedValues : null);
    } else if (optionKey) {
      const updatedValues = filterValue ? [...filterValue, optionKey] : [optionKey];
      setFilterValue(updatedValues);
    }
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

  const filteredOptions: OptionPropsWithKey[] = inputValue
    ? category.selectOptions.filter(opt => {
        const label = opt.label || opt.value;
        return label.toLowerCase().includes(inputValue.toLowerCase());
      })
    : category.selectOptions;

  const placeholderText = category.placeholderText || `Filter by ${category.title}...`;

  const toggle = (toggleRef: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={toggleRef}
      id={`${id}-${category.key}-filter-value-select`}
      aria-label={category.title}
      onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
      isDisabled={isDisabled || category.selectOptions.length === 0}
      isExpanded={isFilterDropdownOpen}
    >
      <TextInputGroup isPlain>
        <TextInputGroupMain
          value={inputValue || (selectedValues.length > 0 ? '' : '')}
          placeholder={selectedValues.length === 0 ? placeholderText : `${selectedValues.length} selected`}
          onChange={(_e, val) => setInputValue(val)}
          onClick={() => setIsFilterDropdownOpen(true)}
          aria-label={category.title}
        />
        {inputValue && (
          <TextInputGroupUtilities>
            <Button
              variant="plain"
              onClick={() => setInputValue('')}
              aria-label="Clear input"
            >
              <TimesIcon />
            </Button>
          </TextInputGroupUtilities>
        )}
      </TextInputGroup>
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
        role="menu"
        toggle={toggle}
        onOpenChange={setIsFilterDropdownOpen}
        onSelect={onFilterSelect}
        isOpen={isFilterDropdownOpen}
        style={isScrollable ? { maxHeight: '60vh', overflowY: 'auto' } : undefined}
      >
        <SelectList>
          {filteredOptions.map(optionProps => (
            <SelectOption
              key={optionProps.key}
              value={optionProps.value}
              isSelected={selectedValues.includes(optionProps.value)}
              isDisabled={optionProps.isDisabled}
              hasCheckbox
            >
              {optionProps.label || optionProps.value}
            </SelectOption>
          ))}
        </SelectList>
      </Select>
    </ToolbarFilter>
  );
};
