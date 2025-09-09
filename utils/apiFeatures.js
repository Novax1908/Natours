class ApiFeatures{
    constructor(query,queryString){
        this.query=query;
        this.queryString=queryString;
    }

    filter(){
        const queryObj={...this.queryString};
        const excludeObj=['page','sort','limit','fields'];

        excludeObj.forEach(el => delete queryObj[el]);
        //const tours=await tourModel.find({price:{$gte:500},ratingAverage:{$gte:4.5}})
        //const tours=await tourModel.find()
        //.where("duration")
        //.equals(5)
        //.where("difficulty")
        //.equals("easy");
        this.query=this.query.find(queryObj);

        return this;
    }

    sort(){
        //---------SORTING--------
        //let query=tourModel.find();
        if(this.queryString.sort){
            const SortBy=this.queryString.sort.split(',').join(' ');
            this.query=this.query.sort(SortBy);
        }
        else{
            this.query=this.query.sort("-createdAt");
        }
        return this;
    }
    
    fieldLimiting(){
        //--------------FIELD LIMITING-------------
        if (this.queryString.fields){
            const fields=this.queryString.fields.split(',').join(' ');
            this.query=this.query.select(fields);
        }

        else{
            this.query=this.query.select("-__v")
        }

        return this;

        //HERE WE ARE DOING THIS SO THAT WE CAN APPLY
        //  THE FITERS AND PAGES,etc
        //const Beforetours=tourModel.find(queryObj);
        //const tours=await Beforetours;

    }

    pagination(){
        //-----------PAGINATION--------------------
        const page=this.queryString.page*1 || 1;
        const limit=this.queryString.limit*1 || 100;

        const skip=(page -1)* limit;
        this.query=this.query.skip(skip).limit(limit);
        
        return this;
    }
}

module.exports =ApiFeatures;