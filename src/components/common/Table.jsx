import React from 'react';
import { Inbox } from 'lucide-react';
import '../../styles/Table.css';

const Table = ({ headers, data, renderRow, actions }) => {
  return (
    <div className="table-container">
      <table className="data-table">
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th key={index}>
                <span className="th-content">{header}</span>
              </th>
            ))}
            {actions && <th><span className="th-content">Actions</span></th>}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={headers.length + (actions ? 1 : 0)} className="no-data">
                <div className="empty-state-table">
                  <Inbox size={48} className="empty-icon" />
                  <p>No data available</p>
                </div>
              </td>
            </tr>
          ) : (
            data.map((item, index) => renderRow(item, index))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;