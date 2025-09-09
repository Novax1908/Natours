const nodemailer=require('nodemailer');
const pug=require('pug');
const htmltoText=require('html-to-text');

//LECTURE 206
module.exports=class Email{
    constructor(user,url){
        this.to=user.email;
        this.firstName=user.name.split(' ')[0];
        this.url=url;
        this.to=`Kshitij <${process.env.EMAIL_FROM}>`
    }
    newTransport(){
        if(process.env.NODE_ENV==='production'){
            //Sendgrid
            return 1;
        }
        return nodemailer.createTransport({
            host:process.env.EMAIL_HOST,
            port:process.env.EMAIL_PORT,
            auth:{
                user:process.env.EMAIL_USERNAME,
                pass:process.env.EMAIL_PASSWORD
            }
        });
    }
    // here what is going to happen is that we will make this func.. send so that all other function function can use it 
    async send(template,subject){
        // 1)Render HTML based on pug template
        const html=pug.renderFile(`../views/emails/${template}.pug`,{
            firstName:this.firstName,
            url:this.url,
            subject
        });

        // 2)Define email options
        const mailOption={
            from:this.from,
            to:this.to,
            subject,
            html,
            text:htmltoText.convert(html)
        };

        // 3) Create a transport and send email
        await this.newTransport().sendMail(mailOption)
    }
    async sendWelcome(){
        await this.send('welcome','Welcome to the natours family!!');
    }
};

