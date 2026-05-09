package com.platform.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.service.IService;
import com.platform.entity.User;

public interface UserService extends IService<User> {

    IPage<User> getPage(int page, int size, String keyword);
}
