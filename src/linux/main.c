#define _GNU_SOURCE
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include "data.h"
typedef void* Widget;
extern void gtk_init(int*,char***);
extern void gtk_main(void),gtk_main_quit(void);
extern Widget gtk_window_new(int);
extern void gtk_window_set_title(Widget,const char*),gtk_window_set_default_size(Widget,int,int);
extern void gtk_widget_set_size_request(Widget,int,int),gtk_container_add(Widget,Widget),gtk_widget_show_all(Widget),gtk_widget_destroy(Widget);
extern Widget gtk_file_chooser_dialog_new(const char*,Widget,int,const char*,...);
extern void gtk_file_chooser_set_current_name(Widget,const char*),gtk_file_chooser_set_do_overwrite_confirmation(Widget,int);
extern char *gtk_file_chooser_get_filename(Widget);
extern int gtk_dialog_run(Widget);
extern Widget gtk_message_dialog_new(Widget,int,int,int,const char*,...);
extern Widget gdk_pixbuf_loader_new(void),gdk_pixbuf_loader_get_pixbuf(Widget);
extern int gdk_pixbuf_loader_write(Widget,const unsigned char*,size_t,void*),gdk_pixbuf_loader_close(Widget,void*);
extern void gtk_window_set_icon(Widget,Widget),g_object_unref(Widget),g_free(void*),g_set_application_name(const char*);
extern unsigned long g_signal_connect_data(Widget,const char*,void(*)(void),void*,void*,int);
#define listen(obj,event,fn) g_signal_connect_data(obj,event,(void(*)(void))(fn),NULL,NULL,0)
extern Widget webkit_web_view_new(void),webkit_web_view_get_user_content_manager(Widget);
extern Widget webkit_web_view_get_settings(Widget);
extern void webkit_settings_set_enable_media_stream(Widget,int);
extern void webkit_settings_set_media_playback_requires_user_gesture(Widget,int);
extern int webkit_user_content_manager_register_script_message_handler(Widget,const char*);
extern void webkit_web_view_load_html(Widget,const char*,const char*);
extern void webkit_web_view_evaluate_javascript(Widget,const char*,long,const char*,const char*,void*,void*,void*);
extern Widget webkit_javascript_result_get_js_value(Widget);
extern char *jsc_value_to_string(Widget);
extern unsigned char *g_base64_decode(const char*,size_t*);
static Widget window,web;
static FILE *pending;
static char label[512];
static void cleanup(void){if(pending)fclose(pending);pending=NULL;}
static int copyOutput(const char *path){
    if(fseek(pending,0,SEEK_SET))return 0;
    char *temp;
    if(asprintf(&temp,"%s.part-XXXXXX",path)<0)return 0;
    int fd=mkstemp(temp);
    if(fd<0){free(temp);return 0;}
    FILE *f=fdopen(fd,"wb");int ok=0;
    if(f){
        unsigned char buf[65536];size_t n;
        while((n=fread(buf,1,sizeof buf,pending))>0)
            if(fwrite(buf,1,n,f)!=n)break;
        ok=feof(pending)&&!ferror(pending)&&!ferror(f);
        if(fclose(f))ok=0;
    }else close(fd);
    if(ok&&rename(temp,path))ok=0;
    if(!ok)unlink(temp);
    free(temp);return ok;
}
static void saveDialog(void){
    Widget dlg=gtk_file_chooser_dialog_new("Сохранить файл",window,1,"Отмена",-6,"Сохранить",-3,NULL);
    gtk_file_chooser_set_do_overwrite_confirmation(dlg,1);
    gtk_file_chooser_set_current_name(dlg,label);
    char *path=gtk_dialog_run(dlg)==-3?gtk_file_chooser_get_filename(dlg):NULL;
    gtk_widget_destroy(dlg);
    if(path&&!copyOutput(path)){
        Widget msg=gtk_message_dialog_new(window,3,3,2,"%s","Не удалось записать файл. Проверьте права на папку и свободное место.");
        gtk_dialog_run(msg);gtk_widget_destroy(msg);
    }
    g_free(path);
}
static void message(Widget sender,Widget result,void *userdata){
    char *packet=jsc_value_to_string(webkit_javascript_result_get_js_value(result));
    if(!packet)return;
    int ok=0;
    if(*packet=='B'&&strlen(packet+1)<sizeof(label)&&!strchr(packet+1,'/')){
        cleanup();strcpy(label,packet+1);pending=tmpfile();ok=pending!=NULL;
    }else if(*packet=='D'&&pending){
        size_t n;unsigned char *piece=g_base64_decode(packet+1,&n);
        ok=piece&&fwrite(piece,1,n,pending)==n;g_free(piece);
    }else if(*packet=='E'&&pending){
        saveDialog();ok=1;cleanup();
    }
    if(!ok)cleanup();
    webkit_web_view_evaluate_javascript(web,ok?"window.isolineAck(true)":"window.isolineAck(false)",-1,NULL,NULL,NULL,NULL,NULL);
    g_free(packet);
}
int main(int argc,char **argv){
    g_set_application_name("Изолинии");
    gtk_init(&argc,&argv);window=gtk_window_new(0);
    gtk_window_set_title(window,"Изолинии");gtk_window_set_default_size(window,1240,820);
    gtk_widget_set_size_request(window,390,500);
    Widget loader=gdk_pixbuf_loader_new();
    if(gdk_pixbuf_loader_write(loader,icon,sizeof(icon),NULL)&&gdk_pixbuf_loader_close(loader,NULL))
        gtk_window_set_icon(window,gdk_pixbuf_loader_get_pixbuf(loader));
    g_object_unref(loader);
    web=webkit_web_view_new();
    Widget settings=webkit_web_view_get_settings(web);
    webkit_settings_set_enable_media_stream(settings,1);
    webkit_settings_set_media_playback_requires_user_gesture(settings,0);
    Widget manager=webkit_web_view_get_user_content_manager(web);
    listen(manager,"script-message-received::isolines",message);
    webkit_user_content_manager_register_script_message_handler(manager,"isolines");
    listen(window,"destroy",gtk_main_quit);
    gtk_container_add(window,web);
    gtk_widget_show_all(window);
    webkit_web_view_load_html(web,html,"https://isolines.invalid/");
    gtk_main();cleanup();return 0;
}
