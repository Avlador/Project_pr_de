
export function localStor(key, fallback){

        try {
            const saved = localStorage.getItem(key);
            if (saved) {
                return JSON.parse(saved);
             } 
               else{
                  return fallback
              }
        } catch {
          return fallback
    // Если данные в localStorage повреждены — используем стартовый mockData.json
    }    
}

export function saveStore(key, value){
  const json = JSON.stringify(value)
  localStorage.setItem(key, json)

}