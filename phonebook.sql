create function f6(sphoneno in phonebook.phoneno%type)
return varchar
is
vadd varchar(10);
begin
select address into vadd from phonebook where sphoneno=phoneno;
return vadd;
end;