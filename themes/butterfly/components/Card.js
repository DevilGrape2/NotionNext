const Card = ({ children, headerSlot, className }) => {
  return (
    <div className={className}>
      <>{headerSlot}</>
      <section className='bf-card px-6 py-5 duration-200'>{children}</section>
    </div>
  )
}
export default Card
