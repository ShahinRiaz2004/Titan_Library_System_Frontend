import { useState } from "react"


function GroupList() {
    let Cities = [
        "herat",
        "Kabul",
        "Mazar",
        "Kapisa"
    ]

    const [selectedItem,setselectedItem]=useState(-1) 




    
    return<>
        <h1>List</h1>
           <ul className="list-group">
            
            {Cities.map((City,index)=>(
                <li key={City} onClick={() => setselectedItem(index)} 
                className={selectedItem === index ? "list-group-item active" :"list-group-item"}>
                    {City}</li>
            ))}
        </ul>
    </>
}
export default GroupList;