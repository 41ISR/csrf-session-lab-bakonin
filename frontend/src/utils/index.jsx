export const handleFormChange = (e, setData) => {
    setData(prev => ({...prev, [e.target.name]: e.target.value}))
}
