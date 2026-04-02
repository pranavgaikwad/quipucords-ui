import React from 'react';
import { Bullseye, Spinner } from '@patternfly/react-core';
import { Tbody, Tr, Td, ExpandableRowContent } from '@patternfly/react-table';
import { StateError } from './StateError';
import { StateNoData } from './StateNoData';

export interface ConditionalTableBodyProps {
  numRenderedColumns: number;
  isLoading?: boolean;
  isError?: boolean;
  isNoData?: boolean;
  errorEmptyState?: React.ReactNode;
  noDataEmptyState?: React.ReactNode;
  children: React.ReactNode;
}

export const ConditionalTableBody: React.FC<ConditionalTableBodyProps> = ({
  numRenderedColumns,
  isLoading = false,
  isError = false,
  isNoData = false,
  errorEmptyState = null,
  noDataEmptyState = null,
  children
}) => (
  <React.Fragment>
    {isLoading ? (
      <Tbody>
        <Tr>
          <Td colSpan={numRenderedColumns}>
            <ExpandableRowContent>
              <Bullseye>
                <Spinner size="xl" />
              </Bullseye>
            </ExpandableRowContent>
          </Td>
        </Tr>
      </Tbody>
    ) : isError ? (
      <Tbody aria-label="Table error">
        <Tr>
          <Td colSpan={numRenderedColumns}>
            <ExpandableRowContent>
              <Bullseye>{errorEmptyState || <StateError />}</Bullseye>
            </ExpandableRowContent>
          </Td>
        </Tr>
      </Tbody>
    ) : isNoData ? (
      <Tbody aria-label="Table error">
        <Tr>
          <Td colSpan={numRenderedColumns}>
            <ExpandableRowContent>
              <Bullseye>{noDataEmptyState || <StateNoData />}</Bullseye>
            </ExpandableRowContent>
          </Td>
        </Tr>
      </Tbody>
    ) : (
      children
    )}
  </React.Fragment>
);
