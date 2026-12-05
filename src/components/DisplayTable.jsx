import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'



const DisplayTable = ({ data, column }) => {
  const table = useReactTable({
    data,
    columns : column,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <div className="max-w-full overflow-x-auto rounded-xl border border-slate-200 bg-white">
    <table className='min-w-[620px] w-full border-collapse text-left text-sm'>
      <thead className='bg-blue-50 text-slate-700'>
        {table.getHeaderGroups().map(headerGroup => (
          <tr key={headerGroup.id}>
            <th scope='col' className='border-b border-slate-200 px-4 py-3 font-semibold'>Sr. No.</th>
            {headerGroup.headers.map(header => (
              <th key={header.id} scope='col' className='whitespace-nowrap border-b border-slate-200 px-4 py-3 font-semibold align-middle'>
                {header.isPlaceholder
                  ? null
                  : flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
              </th>
            ))}
          </tr>
        ))}
      </thead>
      <tbody>
        {table.getRowModel().rows.map((row,index) => (
          <tr key={row.id} className='border-t border-slate-100 transition hover:bg-blue-50'>
            <td className='px-4 py-3 text-slate-500'>{index+1}</td>
            {row.getVisibleCells().map(cell => (
              <td key={cell.id} className='whitespace-nowrap px-4 py-3 text-slate-700'>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
  )
}

export default DisplayTable
