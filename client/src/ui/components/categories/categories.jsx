import { useState,useEffect,useContext } from "react";

import { Plus } from "lucide-react"
import ListGroup from "../baseComps/listGroup";
// import { SidebarContext } from "../App";
// import { SidebarContext } from "../pages/dashboard";
import { SidebarContext } from "../../../contexts/dashboardContexts";

import { useNavigate } from "react-router-dom";

export default function Categories(){
  
  const navigate  = useNavigate();
  const hanldeSelectCategory = async(categoryId)=>{
      navigate(`/dashboard/category?id=${categoryId}`)
  }

    const {

        onAddCategory,
        onEditCategory, 
        onDeleteCategory, 
        
        categories,
        
    }=useContext(SidebarContext)
    return (
    <div>
          <div className="flex items-center px-3 justify-between mb-2 px-2">
            <h3 className="text-sm text-muted-foreground">Categories</h3>
            <button
              onClick={onAddCategory}
              className="p-1 hover:bg-secondary rounded transition-colors"
              aria-label="Add category"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-1 overflow-y-auto h-[200px] border-y border-border  py-2 px-3 w-full">
          
          
                <ListGroup 
                  onEditItem={onEditCategory}
                  onDeleteItem={onDeleteCategory}
                  onSelectItem={hanldeSelectCategory}

                >
                  {categories}
                </ListGroup>
          
         
          </div>
        </div>


    )
}
