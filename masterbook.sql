declare
magcode number(5);
magname varchar(10);
publisher varchar(10);
magtype varchar(10);
proze number(5);
begin
mahcode:=&magcode;
magname:=&magname;
publisher:=&publisher;
magtype:=&magtype;
proze:=&proze;
insert into master_book values(magcode,magname,publisher,magtype,proze);
*end;
/