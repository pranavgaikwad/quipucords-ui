import * as React from 'react';
import {
  MenuToggle,
  MenuToggleElement,
  Select,
  SelectList,
  SelectOption,
  TextInputGroup,
  TextInputGroupMain,
  TextInputGroupUtilities,
  ToolbarFilter,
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
  const [isOpen, setIsOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState('');
  const toggleRef = React.useRef<MenuToggleElement>(null);
  const textInputRef = React.useRef<HTMLInputElement>(null);

  const getDisplayValue = (option: OptionPropsWithKey) => option.label || option.value;

  const getOptionKeyFromDisplayValue = (displayValue: string) =>
    category.selectOptions.find(opt => getDisplayValue(opt) === displayValue)?.key;

  const getDisplayValueFromKey = (key: string) => {
    const opt = category.selectOptions.find(o => o.key === key);
    return opt ? getDisplayValue(opt) : '';
  };

  const onFilterSelect = (_event: React.MouseEvent<Element, MouseEvent> | undefined, value: string | number | undefined) => {
    const optionKey = category.selectOptions.find(opt => opt.value === value)?.key;
    if (!optionKey) return;

    if (filterValue?.includes(optionKey)) {
      const updatedValues = filterValue.filter((item: string) => item !== optionKey);
      setFilterValue(updatedValues.length > 0 ? updatedValues : null);
    } else if (filterValue) {
      setFilterValue([...filterValue, optionKey]);
    } else {
      setFilterValue([optionKey]);
    }
  };

  const onFilterClear = (chip: string) => {
    const optionKey = getOptionKeyFromDisplayValue(chip);
    const newValue = filterValue ? filterValue.filter(val => val !== optionKey) : [];
    setFilterValue(newValue.length > 0 ? newValue : null);
  };

  const labels = filterValue ? filterValue.map(getDisplayValueFromKey).filter(Boolean) : [];

  const filteredOptions = category.selectOptions.filter(opt => {
    if (!inputValue) return true;
    const display = getDisplayValue(opt);
    return display.toLowerCase().includes(inputValue.toLowerCase());
  });

  const placeholderText = category.placeholderText || `Filter by ${category.title}...`;

  const toggle = (toggleRefCb: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={toggleRefCb}
      variant="typeahead"
      onClick={() => setIsOpen(!isOpen)}
      isExpanded={isOpen}
      isDisabled={isDisabled || category.selectOptions.length === 0}
      isFullWidth
    >
      <TextInputGroup isPlain>
        <TextInputGroupMain
          value={inputValue}
          onClick={() => setIsOpen(!isOpen)}
          onChange={(_event, val) => setInputValue(val)}
          id={`${id}-${category.key}-filter-value-select`}
          autoComplete="off"
          placeholder={placeholderText}
          ref={textInputRef}
        />
        {inputValue && (
          <TextInputGroupUtilities>
            <Button
              variant="plain"
              onClick={() => {
                setInputValue('');
                textInputRef.current?.focus();
              }}
              aria-label="Clear input value"
            >
              <TimesIcon aria-hidden />
            </Button>
          </TextInputGroupUtilities>
        )}
      </TextInputGroup>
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
        role="menu"
        toggle={toggle}
        onSelect={onFilterSelect}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        isScrollable={isScrollable}
      >
        <SelectList>
          {filteredOptions.map(option => (
            <SelectOption
              key={option.key}
              value={option.value}
              hasCheckbox
              isSelected={filterValue?.includes(option.key) || false}
            >
              {getDisplayValue(option)}
            </SelectOption>
          ))}
        </SelectList>
      </Select>
    </ToolbarFilter>
  );
};
