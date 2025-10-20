function SearchBar({ value, onChange, placeholder }) {
  return (
    <input
      id="search"
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl bg-neutral-900 border border-neutral-800 px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/60 placeholder:text-neutral-500"
    />
  )
}

export default SearchBar