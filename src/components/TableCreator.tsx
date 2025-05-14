
import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Plus, X, Printer, Upload } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

interface Column {
  id: string;
  name: string;
}

interface DataRow {
  id: string;
  cells: { [key: string]: string };
}

const TableCreator: React.FC = () => {
  const [columns, setColumns] = useState<Column[]>([]);
  const [rows, setRows] = useState<DataRow[]>([]);
  const [newColumnName, setNewColumnName] = useState('');
  const { toast } = useToast();
  const tableRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addColumn = () => {
    if (!newColumnName.trim()) {
      toast({
        title: 'Column name required',
        description: 'Please enter a column name',
        variant: 'destructive',
      });
      return;
    }

    const id = `col-${Date.now()}`;
    const newColumn = { id, name: newColumnName };
    
    setColumns([...columns, newColumn]);
    setNewColumnName('');
  };

  const removeColumn = (id: string) => {
    const updatedColumns = columns.filter(column => column.id !== id);
    
    // Also update rows to remove this column's data
    const updatedRows = rows.map(row => {
      const newCells = { ...row.cells };
      delete newCells[id];
      return { ...row, cells: newCells };
    });
    
    setColumns(updatedColumns);
    setRows(updatedRows);
  };

  const addRow = () => {
    if (columns.length === 0) {
      toast({
        title: 'No columns defined',
        description: 'Please add at least one column first',
        variant: 'destructive',
      });
      return;
    }

    const id = `row-${Date.now()}`;
    const cells: { [key: string]: string } = {};
    
    columns.forEach(column => {
      cells[column.id] = '';
    });
    
    setRows([...rows, { id, cells }]);
  };

  const removeRow = (id: string) => {
    setRows(rows.filter(row => row.id !== id));
  };

  const updateCellValue = (rowId: string, columnId: string, value: string) => {
    const updatedRows = rows.map(row => {
      if (row.id === rowId) {
        return {
          ...row,
          cells: {
            ...row.cells,
            [columnId]: value
          }
        };
      }
      return row;
    });
    
    setRows(updatedRows);
  };

  // Print functionality
  const handlePrint = () => {
    window.print();
  };

  // JSON import functionality
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const jsonData = JSON.parse(e.target?.result as string);
        
        // Process columns
        if (Array.isArray(jsonData.columns)) {
          const newColumns = jsonData.columns.map((col: any) => ({
            id: `col-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: col.name || 'Unnamed Column'
          }));
          
          setColumns(newColumns);
          
          // Process rows
          if (Array.isArray(jsonData.rows)) {
            const newRows = jsonData.rows.map((rowData: any) => {
              const id = `row-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
              const cells: { [key: string]: string } = {};
              
              newColumns.forEach((col, index) => {
                cells[col.id] = rowData[index] || '';
              });
              
              return { id, cells };
            });
            
            setRows(newRows);
          }
          
          toast({
            title: 'Data imported successfully',
            description: `Imported ${newColumns.length} columns and ${jsonData.rows?.length || 0} rows`,
          });
        } else {
          throw new Error('Invalid JSON format');
        }
      } catch (error) {
        toast({
          title: 'Error importing data',
          description: 'The JSON file has an invalid format',
          variant: 'destructive',
        });
        console.error('Error importing JSON:', error);
      }
    };
    reader.readAsText(file);
    
    // Reset the file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-8 print-full-height">
      <Card className="p-6 no-print">
        <h2 className="text-2xl font-bold mb-4">Table Creator</h2>

        {/* Column Creation */}
        <div className="flex flex-col space-y-4">
          <h3 className="text-lg font-medium">Define Columns</h3>
          <div className="flex gap-2">
            <div className="flex-1">
              <Label htmlFor="column-name">Column Name</Label>
              <Input
                id="column-name"
                placeholder="Enter column name"
                value={newColumnName}
                onChange={(e) => setNewColumnName(e.target.value)}
                className="w-full"
              />
            </div>
            <Button 
              onClick={addColumn}
              className="self-end"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Column
            </Button>
          </div>

          {/* Column List */}
          {columns.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {columns.map(column => (
                <div 
                  key={column.id}
                  className="bg-muted flex items-center gap-2 px-3 py-1 rounded-md"
                >
                  <span>{column.name}</span>
                  <button 
                    onClick={() => removeColumn(column.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Row Button and Action Buttons */}
        <div className="mt-8 flex justify-between">
          <div className="flex gap-2">
            <Button onClick={addRow} disabled={columns.length === 0}>
              <Plus className="w-4 h-4 mr-2" />
              Add Row
            </Button>
            
            {/* Hidden file input for JSON import */}
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
            
            <Button 
              onClick={handleImportClick}
              variant="outline"
            >
              <Upload className="w-4 h-4 mr-2" />
              Import JSON
            </Button>
          </div>
          
          <Button 
            onClick={handlePrint}
            variant="outline"
            className="print-button"
          >
            <Printer className="w-4 h-4 mr-2" />
            Print Table
          </Button>
        </div>
      </Card>

      {/* Data Table */}
      {columns.length > 0 && (
        <Card className="p-6 overflow-x-auto print-table-container" ref={tableRef}>
          <div className="print-container">
            <h3 className="text-lg font-medium mb-4 print-header">Data Table</h3>
            
            {rows.length === 0 ? (
              <p className="text-muted-foreground">No data rows yet. Add a row to start.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-table-header">
                      {columns.map(column => (
                        <th key={column.id} className="border border-table-border px-4 py-2 text-left">
                          {column.name}
                        </th>
                      ))}
                      <th className="border border-table-border px-4 py-2 w-16 no-print">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(row => (
                      <tr key={row.id} className="hover:bg-table-hover">
                        {columns.map(column => (
                          <td key={`${row.id}-${column.id}`} className="border border-table-border px-4 py-2">
                            <Input 
                              value={row.cells[column.id] || ''}
                              onChange={(e) => updateCellValue(row.id, column.id, e.target.value)}
                              className="border-0 bg-transparent focus-visible:ring-0 px-0 h-8"
                            />
                          </td>
                        ))}
                        <td className="border border-table-border px-4 py-2 no-print">
                          <button
                            onClick={() => removeRow(row.id)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};

export default TableCreator;
